package com.makemytour.hotel;

import com.makemytour.common.BadRequestException;
import com.makemytour.hotel.dto.HotelDtos.*;
import com.makemytour.hotel.entity.Hotel;
import com.makemytour.hotel.entity.HotelRoomType;
import com.makemytour.hotel.repository.HotelRepository;
import com.makemytour.hotel.repository.HotelRoomTypeRepository;
import com.makemytour.hotel.service.HotelBookingService;
import com.makemytour.hotel.service.HotelSearchService;
import com.makemytour.hotel.service.RoomPreferenceService;
import com.makemytour.user.User;
import com.makemytour.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class HotelRoomSelectionIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private HotelRepository hotelRepository;
    @Autowired private HotelRoomTypeRepository roomTypeRepository;
    @Autowired private HotelSearchService hotelSearchService;
    @Autowired private HotelBookingService hotelBookingService;
    @Autowired private RoomPreferenceService preferenceService;
    @Autowired private UserRepository userRepository;

    private User demoUser;
    private Hotel hotel;
    private List<HotelRoomType> rooms;

    @BeforeEach
    void setup() {
        demoUser = userRepository.findByEmailIgnoreCase("demo@makemytour.com").orElseThrow();
        hotel = hotelRepository.findAll().stream()
            .filter(h -> roomTypeRepository.findByHotelIdAndActiveTrueOrderByPricePerNightAsc(h.getId()).size() >= 2)
            .findFirst().orElseThrow();
        rooms = roomTypeRepository.findByHotelIdAndActiveTrueOrderByPricePerNightAsc(hotel.getId());
    }

    @Test
    void roomCategoriesImagesAndAmenitiesRetrieved() throws Exception {
        LocalDate in = LocalDate.now().plusDays(10);
        LocalDate out = LocalDate.now().plusDays(12);

        mockMvc.perform(get("/api/hotels/" + hotel.getId() + "/rooms")
                .param("checkIn", in.toString())
                .param("checkOut", out.toString())
                .param("rooms", "1"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].roomCategory").isNotEmpty())
            .andExpect(jsonPath("$[0].roomSizeSqft").isNumber())
            .andExpect(jsonPath("$[0].roomView").isNotEmpty())
            .andExpect(jsonPath("$[0].roomImages.length()").value(3))
            .andExpect(jsonPath("$[0].amenities.length()").value(org.hamcrest.Matchers.greaterThan(2)));
    }

    @Test
    void availabilityValidationPreventsOverbooking() {
        HotelRoomType room = rooms.get(rooms.size() - 1);
        LocalDate in = LocalDate.now().plusDays(10);
        LocalDate out = LocalDate.now().plusDays(12);

        var avail = hotelSearchService.checkRoomAvailability(room.getId(), in, out, 1);
        assertThat(avail.isAvailable()).isTrue();

        int overCount = Math.min(10, avail.getMinAvailableRooms() + 1);
        if (overCount > avail.getMinAvailableRooms()) {
            var over = hotelSearchService.checkRoomAvailability(room.getId(), in, out, overCount);
            assertThat(over.isAvailable()).isFalse();
        }

        CreateHotelBookingRequest badReq = new CreateHotelBookingRequest();
        badReq.setHotelId(hotel.getId());
        badReq.setRoomTypeId(room.getId());
        badReq.setCheckIn(in);
        badReq.setCheckOut(out);
        badReq.setRoomCount(Math.min(10, avail.getMinAvailableRooms() + 1));
        badReq.setAdultCount(2);
        badReq.setChildCount(0);
        badReq.setContactName("Test User");
        badReq.setContactEmail("test@example.com");
        badReq.setContactPhone("9999999999");
        HotelGuestInput g = new HotelGuestInput();
        g.setGuestName("Test User");
        g.setGuestType("ADULT");
        g.setRoomNumber(1);
        badReq.setGuests(List.of(g));

        if (avail.getMinAvailableRooms() < 10) {
            assertThatThrownBy(() -> hotelBookingService.createBooking(badReq, demoUser, null))
                .isInstanceOf(BadRequestException.class);
        }
    }

    @Test
    void upgradePricingAndInvoicePersistence() {
        HotelRoomType baseRoom = rooms.get(0);
        HotelRoomType upgradedRoom = rooms.get(rooms.size() - 1);
        LocalDate in = LocalDate.now().plusDays(14);
        LocalDate out = LocalDate.now().plusDays(16);

        HotelBookingPreviewRequest p1 = new HotelBookingPreviewRequest();
        p1.setHotelId(hotel.getId());
        p1.setRoomTypeId(baseRoom.getId());
        p1.setCheckIn(in);
        p1.setCheckOut(out);
        p1.setRoomCount(1);
        p1.setAdultCount(2);
        var sum1 = hotelBookingService.previewBooking(p1);

        HotelBookingPreviewRequest p2 = new HotelBookingPreviewRequest();
        p2.setHotelId(hotel.getId());
        p2.setRoomTypeId(upgradedRoom.getId());
        p2.setCheckIn(in);
        p2.setCheckOut(out);
        p2.setRoomCount(1);
        p2.setAdultCount(2);
        var sum2 = hotelBookingService.previewBooking(p2);

        assertThat(sum2.getTotalAmount()).isGreaterThan(sum1.getTotalAmount());

        int beforeAvail = hotelSearchService.checkRoomAvailability(upgradedRoom.getId(), in, out, 1).getMinAvailableRooms();

        CreateHotelBookingRequest req = new CreateHotelBookingRequest();
        req.setHotelId(hotel.getId());
        req.setRoomTypeId(upgradedRoom.getId());
        req.setCheckIn(in);
        req.setCheckOut(out);
        req.setRoomCount(1);
        req.setAdultCount(2);
        req.setChildCount(0);
        req.setContactName("Aarav Test");
        req.setContactEmail("aarav@example.com");
        req.setContactPhone("9876543210");
        req.setUpgradedFromRoomName(baseRoom.getRoomName());
        req.setPreferenceSnapshot("Category:" + upgradedRoom.getRoomCategory());
        HotelGuestInput g = new HotelGuestInput();
        g.setGuestName("Aarav Test");
        g.setGuestType("ADULT");
        g.setRoomNumber(1);
        req.setGuests(List.of(g));

        // Payment failure should NOT deduct inventory
        var failedBooking = hotelBookingService.createBooking(req, demoUser, null);
        SimulateHotelPaymentRequest failPay = new SimulateHotelPaymentRequest();
        failPay.setPaymentMethod("UPI");
        failPay.setOutcome("FAILED");
        var failedRes = hotelBookingService.simulatePayment(failedBooking.getId(), failPay, demoUser, null);
        assertThat(failedRes.getBookingStatus()).isEqualTo("FAILED");
        int afterFailAvail = hotelSearchService.checkRoomAvailability(upgradedRoom.getId(), in, out, 1).getMinAvailableRooms();
        assertThat(afterFailAvail).isEqualTo(beforeAvail);

        // Payment success SHOULD deduct inventory and populate invoice
        var okBooking = hotelBookingService.createBooking(req, demoUser, null);
        SimulateHotelPaymentRequest okPay = new SimulateHotelPaymentRequest();
        okPay.setPaymentMethod("CARD");
        okPay.setOutcome("SUCCESS");
        var okRes = hotelBookingService.simulatePayment(okBooking.getId(), okPay, demoUser, null);
        assertThat(okRes.getBookingStatus()).isEqualTo("CONFIRMED");
        assertThat(okRes.getRoomCategory()).isEqualTo(upgradedRoom.getRoomCategory());
        assertThat(okRes.getUpgradedFromRoomName()).isEqualTo(baseRoom.getRoomName());

        int afterOkAvail = hotelSearchService.checkRoomAvailability(upgradedRoom.getId(), in, out, 1).getMinAvailableRooms();
        assertThat(afterOkAvail).isEqualTo(beforeAvail - 1);

        var invoice = hotelBookingService.getInvoice(okBooking.getId(), demoUser, null);
        assertThat(invoice.getRoomName()).isEqualTo(upgradedRoom.getRoomName());
        assertThat(invoice.getRoomCategory()).isEqualTo(upgradedRoom.getRoomCategory());
        assertThat(invoice.getUpgradedFromRoomName()).isEqualTo(baseRoom.getRoomName());
    }

    @Test
    void savedRoomPreferencesCreateAndRetrieve() {
        RoomPreferenceRequest req = new RoomPreferenceRequest();
        req.setPreferredCategory("DELUXE");
        req.setPreferredBedConfig("KING");
        req.setPreferredView("SEA");
        req.setPreferredAmenities(List.of("Free Wi-Fi", "Balcony"));

        var saved = preferenceService.savePreferences(demoUser, req);
        assertThat(saved.getPreferredCategory()).isEqualTo("DELUXE");
        assertThat(saved.getPreferredBedConfig()).isEqualTo("KING");
        assertThat(saved.getPreferredView()).isEqualTo("SEA");
        assertThat(saved.getPreferredAmenities()).containsExactly("Free Wi-Fi", "Balcony");

        var fetched = preferenceService.getPreferences(demoUser);
        assertThat(fetched.getPreferredCategory()).isEqualTo("DELUXE");
    }
}
