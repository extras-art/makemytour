package com.makemytour.flightstatus.notification;

import com.makemytour.common.ResourceNotFoundException;
import com.makemytour.flight.Flight;
import com.makemytour.flightstatus.dto.FlightNotificationDto;
import com.makemytour.flightstatus.entity.FlightNotification;
import com.makemytour.flightstatus.entity.TrackedFlight;
import com.makemytour.flightstatus.enums.FlightStatusEnum;
import com.makemytour.flightstatus.repository.FlightNotificationRepository;
import com.makemytour.flightstatus.repository.TrackedFlightRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class FlightNotificationService {

    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("h:mm a");

    private final FlightNotificationRepository notificationRepository;
    private final TrackedFlightRepository trackedFlightRepository;

    public FlightNotificationService(
        FlightNotificationRepository notificationRepository,
        TrackedFlightRepository trackedFlightRepository
    ) {
        this.notificationRepository = notificationRepository;
        this.trackedFlightRepository = trackedFlightRepository;
    }

    @Transactional
    public void notifyTrackedUsers(Flight flight, FlightStatusEnum previousStatus, LocalDateTime previousEta) {
        List<TrackedFlight> trackers = trackedFlightRepository.findByFlightIdWithUser(flight.getId());
        if (trackers.isEmpty()) {
            return;
        }

        String title = buildTitle(flight, previousStatus, previousEta);
        String message = buildMessage(flight, previousStatus, previousEta);
        String eventKey = flight.getFlightNumber() + ":v" + flight.getEventVersion();

        for (TrackedFlight tracker : trackers) {
            Long userId = tracker.getUser().getId();
            if (!notificationRepository.existsByUserIdAndEventKey(userId, eventKey)) {
                notificationRepository.save(
                    FlightNotification.builder()
                        .user(tracker.getUser())
                        .flight(flight)
                        .flightNumber(flight.getFlightNumber())
                        .title(title)
                        .message(message)
                        .status(flight.getCurrentStatus())
                        .eventKey(eventKey)
                        .read(false)
                        .createdAt(LocalDateTime.now())
                        .build()
                );
            }
        }
    }

    public List<FlightNotificationDto> getUserNotifications(Long userId) {
        return notificationRepository.findTop50ByUserIdOrderByCreatedAtDesc(userId)
            .stream()
            .map(this::toDto)
            .toList();
    }

    @Transactional
    public FlightNotificationDto markAsRead(Long userId, Long notificationId) {
        FlightNotification notif = notificationRepository.findByIdAndUserId(notificationId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        notif.setRead(true);
        notificationRepository.save(notif);
        return toDto(notif);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        List<FlightNotification> all = notificationRepository.findTop50ByUserIdOrderByCreatedAtDesc(userId);
        all.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(all);
    }

    @Transactional
    public void clearUserNotifications(Long userId) {
        notificationRepository.deleteByUserId(userId);
    }

    private String buildTitle(Flight flight, FlightStatusEnum prevStatus, LocalDateTime prevEta) {
        String fn = flight.getFlightNumber();
        return switch (flight.getCurrentStatus()) {
            case DELAYED -> "Flight " + fn + " delayed";
            case BOARDING -> "Boarding started for " + fn;
            case DEPARTED -> "Flight " + fn + " departed";
            case CANCELLED -> "Flight " + fn + " cancelled";
            case LANDED -> "Flight " + fn + " landed";
            case IN_AIR -> (prevStatus == FlightStatusEnum.IN_AIR && prevEta != null && !prevEta.equals(flight.getEstimatedArrival()))
                ? "Estimated arrival updated for " + fn
                : "Flight " + fn + " is now in air";
            default -> "Flight " + fn + " status updated";
        };
    }

    private String buildMessage(Flight flight, FlightStatusEnum prevStatus, LocalDateTime prevEta) {
        String fn = flight.getFlightNumber();
        String route = flight.getOriginCity() + " to " + flight.getDestinationCity();
        return switch (flight.getCurrentStatus()) {
            case DELAYED -> "Your flight " + fn + " from " + route + " is delayed by "
                + formatDuration(flight.getDelayMinutes())
                + (flight.getDelayReason() != null ? " due to " + flight.getDelayReason() : ".");
            case BOARDING -> "Boarding is now in progress for flight " + fn + " at " + flight.getGate() + " (" + flight.getTerminal() + ").";
            case DEPARTED -> "Your flight " + fn + " has departed from " + flight.getOriginCity() + ".";
            case CANCELLED -> "Your flight " + fn + " from " + route + " has been cancelled."
                + (flight.getCancellationReason() != null ? " Reason: " + flight.getCancellationReason() : "");
            case LANDED -> "Your flight " + fn + " has landed at " + flight.getDestinationCity() + ".";
            case IN_AIR -> {
                String eta = flight.getEstimatedArrival() != null ? flight.getEstimatedArrival().format(TIME_FMT) : "TBD";
                if (prevStatus == FlightStatusEnum.IN_AIR && prevEta != null && !prevEta.equals(flight.getEstimatedArrival())) {
                    yield "Your estimated arrival time for " + fn + " has been updated to " + eta + ".";
                }
                yield "Your flight " + fn + " is in the air. Estimated arrival: " + eta + ".";
            }
            default -> "Flight " + fn + " (" + route + ") is now " + flight.getStatusDisplay() + ".";
        };
    }

    private String formatDuration(int minutes) {
        if (minutes <= 0) return "0 minutes";
        int hrs = minutes / 60;
        int mins = minutes % 60;
        if (hrs > 0 && mins > 0) return hrs + "h " + mins + "m";
        if (hrs > 0) return hrs == 1 ? "1 hour" : hrs + " hours";
        return mins + " minutes";
    }

    private FlightNotificationDto toDto(FlightNotification n) {
        return FlightNotificationDto.builder()
            .id(n.getId())
            .flightNumber(n.getFlightNumber())
            .title(n.getTitle())
            .message(n.getMessage())
            .status(n.getStatus())
            .read(n.isRead())
            .createdAt(n.getCreatedAt())
            .build();
    }
}
