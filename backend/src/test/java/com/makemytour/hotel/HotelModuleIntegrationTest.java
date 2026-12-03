package com.makemytour.hotel;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.makemytour.hotel.dto.HotelDtos.*;
import com.makemytour.hotel.entity.Hotel;
import com.makemytour.hotel.entity.HotelRoomType;
import com.makemytour.hotel.repository.HotelCouponRepository;
import com.makemytour.hotel.repository.HotelRepository;
import com.makemytour.hotel.service.HotelBookingService;
import com.makemytour.hotel.service.HotelSearchService;
import com.makemytour.user.User;
import com.makemytour.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class HotelModuleIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private HotelRepository hotelRepository;
    @Autowired private HotelCouponRepository couponRepository;
    @Autowired private HotelSearchService hotelSearchService;
    @Autowired private HotelBookingService hotelBookingService;
    @Autowired private UserRepository userRepository;

    private User demoUser;
    private User otherUser;
    private Hotel goaHotel;
    private HotelRoomType roomType;

    @BeforeEach
    void setup() {
        demoUser = userRepository.findByEmailIgnoreCase("demo@makemytour.com").orElseThrow();
        otherUser = userRepository.findByEmailIgnoreCase("other.hotel@makemytour.com")
            .orElseGet(() -> userRepository.save(User.builder()
                .name("Other Hotel User")
                .email("other.hotel@makemytour.com")
                .passwordHash(demoUser.getPasswordHash())
                .role("ROLE_USER")
                .build()));

        goaHotel = hotelRepository.searchActiveByDestination("Goa").get(0);
        roomType = goaHotel.getRoomTypes().get(0);
    }

    @Test
    void seededInventoryAndSearchByDestinationAndDates() throws Exception {
        assertThat(hotelRepository.count()).isGreaterThanOrEqualTo(15);

        LocalDate checkIn = LocalDate.now().plusDays(5);
        LocalDate checkOut = checkIn.plusDays(2);

        mockMvc.perform(get("/api/hotels/search")
                .param("destination", "Goa")
                .param("checkIn", checkIn.toString())
                .param("checkOut", checkOut.toString())
                .param("rooms", "1")
                .param("adults", "2"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(5)));
    }

    @Test
    void invalidDateRangesRejected() throws Exception {
        LocalDate past = LocalDate.now().minusDays(1);
        mockMvc.perform(get("/api/hotels/search")
                .param("checkIn", past.toString())
                .param("checkOut", LocalDate.now().plusDays(1).toString()))
            .andExpect(status().isBadRequest());

        LocalDate future = LocalDate.now().plusDays(4);
        mockMvc.perform(get("/api/hotels/search")
                .param("checkIn", future.toString())
                .param("checkOut", future.toString()))
            .andExpect(status().isBadRequest());
    }

    @Test
    void guestCapacityAndCouponValidation() throws Exception {
        LocalDate checkIn = LocalDate.now().plusDays(6);
        LocalDate checkOut = checkIn.plusDays(2);

        HotelBookingPreviewRequest tooManyAdults = new HotelBookingPreviewRequest();
        tooManyAdults.setHotelId(goaHotel.getId());
        tooManyAdults.setRoomTypeId(roomType.getId());
        tooManyAdults.setCheckIn(checkIn);
        tooManyAdults.setCheckOut(checkOut);
        tooManyAdults.setRoomCount(1);
        tooManyAdults.setAdultCount(10);

        mockMvc.perform(post("/api/hotel-bookings/preview")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(tooManyAdults)))
            .andExpect(status().isBadRequest());

        HotelBookingPreviewRequest validWithCoupon = new HotelBookingPreviewRequest();
        validWithCoupon.setHotelId(goaHotel.getId());
        validWithCoupon.setRoomTypeId(roomType.getId());
        validWithCoupon.setCheckIn(checkIn);
        validWithCoupon.setCheckOut(checkOut);
        validWithCoupon.setRoomCount(1);
        validWithCoupon.setAdultCount(2);
        validWithCoupon.setCouponCode("STAY500");

        mockMvc.perform(post("/api/hotel-bookings/preview")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(validWithCoupon)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.couponCode").value("STAY500"))
            .andExpect(jsonPath("$.couponDiscountAmount").value(500.00));

        validWithCoupon.setCouponCode("BADCODE999");
        mockMvc.perform(post("/api/hotel-bookings/preview")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(validWithCoupon)))
            .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(username = "demo@makemytour.com", roles = {"USER"})
    void paymentLifecycleInventoryDeductionDuplicatePreventionAndInvoice() throws Exception {
        LocalDate checkIn = LocalDate.now().plusDays(10);
        LocalDate checkOut = checkIn.plusDays(2);
        int initialAvail = hotelSearchService.computeMinAvailableRooms(roomType, checkIn, checkOut, 2);

        CreateHotelBookingRequest req = new CreateHotelBookingRequest();
        req.setHotelId(goaHotel.getId());
        req.setRoomTypeId(roomType.getId());
        req.setCheckIn(checkIn);
        req.setCheckOut(checkOut);
        req.setRoomCount(2);
        req.setAdultCount(2);
        req.setChildCount(0);
        req.setCouponCode("STAY500");
        req.setContactName("Demo User");
        req.setContactEmail("demo@makemytour.com");
        req.setContactPhone("9876543210");
        HotelGuestInput g1 = new HotelGuestInput();
        g1.setGuestName("Demo User");
        g1.setGuestType("PRIMARY");
        g1.setRoomNumber(1);
        req.setGuests(List.of(g1));

        // 1. Failed payment does NOT deduct inventory
        var failedBooking = hotelBookingService.createBooking(req, demoUser, null);
        SimulateHotelPaymentRequest failPay = new SimulateHotelPaymentRequest();
        failPay.setPaymentMethod("CARD");
        failPay.setOutcome("FAILED");
        var failedRes = hotelBookingService.simulatePayment(failedBooking.getId(), failPay, demoUser, null);
        assertThat(failedRes.getBookingStatus()).isEqualTo("FAILED");
        assertThat(hotelSearchService.computeMinAvailableRooms(roomType, checkIn, checkOut, 2))
            .isEqualTo(initialAvail);

        // 2. Cancelled payment does NOT deduct inventory
        var cancelledBooking = hotelBookingService.createBooking(req, demoUser, null);
        SimulateHotelPaymentRequest cancelPay = new SimulateHotelPaymentRequest();
        cancelPay.setPaymentMethod("UPI");
        cancelPay.setOutcome("CANCELLED");
        var cancelRes = hotelBookingService.simulatePayment(cancelledBooking.getId(), cancelPay, demoUser, null);
        assertThat(cancelRes.getBookingStatus()).isEqualTo("CANCELLED");
        assertThat(hotelSearchService.computeMinAvailableRooms(roomType, checkIn, checkOut, 2))
            .isEqualTo(initialAvail);

        // 3. Successful payment confirms and deducts 2 rooms across both nights
        var okBooking = hotelBookingService.createBooking(req, demoUser, null);
        SimulateHotelPaymentRequest okPay = new SimulateHotelPaymentRequest();
        okPay.setPaymentMethod("UPI");
        okPay.setOutcome("SUCCESS");
        var okRes = hotelBookingService.simulatePayment(okBooking.getId(), okPay, demoUser, null);
        assertThat(okRes.getBookingStatus()).isEqualTo("CONFIRMED");
        assertThat(okRes.getPaymentStatus()).isEqualTo("SUCCESS");
        assertThat(hotelSearchService.computeMinAvailableRooms(roomType, checkIn, checkOut, 2))
            .isEqualTo(initialAvail - 2);

        // 4. Duplicate payment attempt rejected
        mockMvc.perform(post("/api/hotel-bookings/" + okBooking.getId() + "/payment/simulate")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(okPay)))
            .andExpect(status().isBadRequest());

        // 5. Invoice & My Trips retrieval
        mockMvc.perform(get("/api/hotel-bookings/" + okBooking.getId() + "/invoice"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.bookingReference").value(okRes.getBookingReference()))
            .andExpect(jsonPath("$.paymentStatus").value("SUCCESS"));

        mockMvc.perform(get("/api/hotel-bookings/my"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].id").value(okBooking.getId()));
    }
}
