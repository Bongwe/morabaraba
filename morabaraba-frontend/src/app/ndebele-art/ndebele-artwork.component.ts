import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NdebeleArtwork } from './ndebele-art.model';

/** Draws one generated Ndebele artwork as a scalable SVG. */
@Component({
  selector: 'app-ndebele-artwork',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      [attr.viewBox]="'0 0 ' + art.size + ' ' + art.size"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      [attr.aria-label]="'Ndebele artwork: ' + art.title"
    >
      <g class="fills">
        <polygon
          *ngFor="let t of art.triangles; trackBy: trackByIndex"
          [attr.points]="t.points"
          [attr.fill]="t.fill"
          [attr.stroke]="t.fill"
        />
      </g>
      <path class="outline" [attr.d]="art.outlinePath" [attr.stroke]="art.ink" [attr.stroke-width]="art.outlineWidth" />
      <path class="grid" [attr.d]="art.gridPath" [attr.stroke]="art.ink" [attr.stroke-width]="art.gridWidth" />
      <rect
        class="frame"
        [attr.x]="art.frameWidth / 2"
        [attr.y]="art.frameWidth / 2"
        [attr.width]="art.size - art.frameWidth"
        [attr.height]="art.size - art.frameWidth"
        [attr.stroke]="art.ink"
        [attr.stroke-width]="art.frameWidth"
      />
    </svg>
  `,
  styles: [`
    :host { display: block; width: 100%; height: 100%; }
    svg { display: block; width: 100%; height: 100%; }
    .fills polygon { stroke-width: 1.2; stroke-linejoin: round; }
    .outline { fill: none; stroke-linecap: round; stroke-linejoin: round; }
    .grid { fill: none; stroke-linecap: square; }
    .frame { fill: none; }
  `]
})
export class NdebeleArtworkComponent {
  @Input({ required: true }) art!: NdebeleArtwork;

  trackByIndex(index: number): number {
    return index;
  }
}
