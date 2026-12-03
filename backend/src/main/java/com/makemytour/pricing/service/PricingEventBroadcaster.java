package com.makemytour.pricing.service;

import com.makemytour.pricing.event.PricingUpdatedEvent;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class PricingEventBroadcaster {

    private final List<SseEmitter> emitters = new CopyOnWriteArrayList<>();
    private final AtomicLong version = new AtomicLong(1L);

    public SseEmitter subscribe() {
        SseEmitter emitter = new SseEmitter(0L);
        emitters.add(emitter);

        emitter.onCompletion(() -> emitters.remove(emitter));
        emitter.onTimeout(() -> {
            emitters.remove(emitter);
            emitter.complete();
        });
        emitter.onError(ex -> emitters.remove(emitter));

        try {
            emitter.send(SseEmitter.event()
                .name("CONNECTED")
                .data(Map.of(
                    "eventType", "CONNECTED",
                    "version", version.get(),
                    "updatedAt", LocalDateTime.now().toString()
                )));
        } catch (IOException ex) {
            emitters.remove(emitter);
        }

        return emitter;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void onPricingUpdated(PricingUpdatedEvent event) {
        long currentVersion = version.incrementAndGet();
        Map<String, Object> payload = Map.of(
            "eventType", "PRICING_UPDATED",
            "version", currentVersion,
            "reason", event.reason() != null ? event.reason() : "Pricing rules updated",
            "updatedAt", (event.updatedAt() != null ? event.updatedAt() : LocalDateTime.now()).toString()
        );

        for (SseEmitter emitter : emitters) {
            try {
                emitter.send(SseEmitter.event()
                    .name("PRICING_UPDATED")
                    .data(payload));
            } catch (Exception ex) {
                emitters.remove(emitter);
            }
        }
    }

    public int getActiveSubscriberCount() {
        return emitters.size();
    }

    public long getCurrentVersion() {
        return version.get();
    }
}
