package com.makemytour.refund.service;

import com.makemytour.refund.event.RefundStatusUpdatedEvent;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class RefundEventBroadcaster {

    private final ConcurrentHashMap<Long, List<SseEmitter>> userEmitters = new ConcurrentHashMap<>();

    public SseEmitter subscribe(Long userId) {
        SseEmitter emitter = new SseEmitter(0L);
        List<SseEmitter> list = userEmitters.computeIfAbsent(userId, id -> new CopyOnWriteArrayList<>());
        list.add(emitter);

        Runnable cleanup = () -> {
            List<SseEmitter> current = userEmitters.get(userId);
            if (current != null) {
                current.remove(emitter);
                if (current.isEmpty()) {
                    userEmitters.remove(userId, current);
                }
            }
        };

        emitter.onCompletion(cleanup);
        emitter.onTimeout(() -> {
            cleanup.run();
            emitter.complete();
        });
        emitter.onError(ex -> cleanup.run());

        try {
            emitter.send(SseEmitter.event()
                .name("CONNECTED")
                .data(Map.of(
                    "eventType", "CONNECTED",
                    "updatedAt", LocalDateTime.now().toString()
                )));
        } catch (IOException ex) {
            cleanup.run();
        }

        return emitter;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void onRefundStatusUpdated(RefundStatusUpdatedEvent event) {
        if (event.userId() == null) {
            return;
        }
        List<SseEmitter> list = userEmitters.get(event.userId());
        if (list == null || list.isEmpty()) {
            return;
        }

        Map<String, Object> payload = Map.of(
            "eventType", "REFUND_STATUS_UPDATED",
            "refundId", event.refundId(),
            "bookingId", event.bookingId(),
            "status", event.status().name(),
            "updatedAt", (event.updatedAt() != null ? event.updatedAt() : LocalDateTime.now()).toString()
        );

        for (SseEmitter emitter : list) {
            try {
                emitter.send(SseEmitter.event()
                    .name("REFUND_STATUS_UPDATED")
                    .data(payload));
            } catch (Exception ex) {
                list.remove(emitter);
            }
        }
    }

    public int getSubscriberCountForUser(Long userId) {
        List<SseEmitter> list = userEmitters.get(userId);
        return list != null ? list.size() : 0;
    }
}
