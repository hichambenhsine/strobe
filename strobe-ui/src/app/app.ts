import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { StrobeContextStore } from './services/strobe-context.store';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App implements OnInit {
  public readonly store = inject(StrobeContextStore);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.store.initialize();
  }

  public onTargetChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.store.selectTarget(select.value);
    this.router.navigate(['/telemetry']);
  }
}
