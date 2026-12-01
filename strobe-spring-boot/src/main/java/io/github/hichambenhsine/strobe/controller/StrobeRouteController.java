package io.github.hichambenhsine.strobe.controller;

import io.github.hichambenhsine.strobe.model.StrobeRouteDto;
import io.github.hichambenhsine.strobe.service.StrobeRouteService;
import io.github.hichambenhsine.strobe.service.StrobeWriteGuard;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

@RestController
@RequestMapping("/strobe/api/routes")
public class StrobeRouteController {
    private final StrobeRouteService routeService;
    private final StrobeWriteGuard writeGuard;

    public StrobeRouteController(StrobeRouteService routeService, StrobeWriteGuard writeGuard) {
        this.routeService = routeService;
        this.writeGuard = writeGuard;
    }

    @GetMapping
    public Flux<StrobeRouteDto> getAllRoutes() {
        return routeService.getAllRoutes();
    }

    @PostMapping
    public ResponseEntity<StrobeRouteDto> createRoute(@RequestBody StrobeRouteDto route) {
        writeGuard.assertWritable();
        StrobeRouteDto created = routeService.saveRoute(route);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRoute(@PathVariable("id") String id) {
        writeGuard.assertWritable();
        boolean removed = routeService.deleteRoute(id);
        return removed ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @PutMapping("/{id}/toggle")
    public ResponseEntity<StrobeRouteDto> toggleRoute(@PathVariable("id") String id) {
        writeGuard.assertWritable();
        return routeService.toggleRouteStatus(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
