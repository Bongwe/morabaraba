import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NdebeleArtwork } from './ndebele-art.model';
import { NdebeleArtGeneratorService } from './ndebele-art-generator.service';
import { NdebeleArtworkComponent } from './ndebele-artwork.component';

/** Page that shows one generated Ndebele artwork at a time and replaces it every 2 minutes. */
@Component({
  selector: 'app-ndebele-art',
  standalone: true,
  imports: [CommonModule, RouterLink, NdebeleArtworkComponent],
  template: `
    <div class="page">
      <header class="header">
        <a routerLink="/" class="back">&#9664; ARCADE</a>
        <h1>Ndebele Inspired <span class="accent">Art</span></h1>
        <p class="sub">Generated 8 &times; 8 Ndebele-style artwork</p>
      </header>

      <main class="stage">
        <figure class="canvas">
          <app-ndebele-artwork
            *ngFor="let a of [artwork]; trackBy: trackBySeed"
            class="art"
            [art]="a"
            [showGrid]="showGrid"
            [showOutlines]="showOutlines"
          ></app-ndebele-artwork>
        </figure>

        <div class="info">
          <span class="title">{{ artwork.title }}</span>
          <span class="swatches" aria-hidden="true">
            <i *ngFor="let c of artwork.colours" [style.background]="c"></i>
          </span>
          <span class="seed">No. {{ seedLabel }}</span>
        </div>

        <div class="toggles">
          <label><input type="checkbox" [checked]="showGrid" (change)="showGrid = !showGrid" /> Block lines</label>
          <label><input type="checkbox" [checked]="showOutlines" (change)="showOutlines = !showOutlines" /> Colour outlines</label>
        </div>

        <div class="controls">
          <button class="generate-btn" type="button" (click)="generate()">Generate New Artwork</button>
          <div class="timer" role="timer" aria-live="off">
            <span class="timer-label">Next artwork in</span>
            <span class="timer-value">{{ countdown }}</span>
            <span class="timer-bar"><span [style.width.%]="progress * 100"></span></span>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    :host { display: block; }

    .page {
      min-height: 100vh;
      background: #05050f;
      color: #e0e0e0;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px 16px 28px;
      box-sizing: border-box;
    }

    .header {
      position: relative;
      width: 100%;
      max-width: 960px;
      text-align: center;
      margin-bottom: 16px;
    }

    .back {
      position: absolute;
      left: 0;
      top: 4px;
      font-family: 'Press Start 2P', 'Courier New', monospace;
      font-size: 9px;
      color: #7dd3fc;
      text-decoration: none;
      letter-spacing: 2px;
    }
    .back:hover { color: #fff; }

    h1 {
      font-family: 'Press Start 2P', 'Courier New', monospace;
      font-size: clamp(16px, 3.4vw, 30px);
      letter-spacing: 4px;
      margin: 24px 0 10px;
      color: #fff;
      text-shadow: 0 0 10px #f4c20d, 0 0 28px #e0301e;
    }
    .accent { color: #f4c20d; }

    .sub { margin: 0; font-size: 13px; color: #9ca3af; }

    .stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
      width: 100%;
    }

    .canvas {
      margin: 0;
      width: min(92vw, calc(100vh - 260px));
      min-width: 260px;
      aspect-ratio: 1 / 1;
      box-shadow: 0 0 0 1px #1e1e40, 0 18px 60px rgba(0, 0, 0, 0.7), 0 0 50px rgba(244, 194, 13, 0.12);
      background: #141414;
    }

    .art { animation: reveal 0.7s ease-out; }

    @keyframes reveal {
      from { opacity: 0; transform: scale(0.985); }
      to   { opacity: 1; transform: scale(1); }
    }

    .info {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 10px 14px;
      font-size: 13px;
      color: #c7c7d9;
    }
    .title { font-weight: 600; }
    .seed { color: #6b7280; font-family: 'Courier New', monospace; }
    .swatches { display: inline-flex; gap: 3px; }
    .swatches i {
      display: inline-block;
      width: 14px;
      height: 14px;
      border: 2px solid #141414;
      outline: 1px solid #2e2e4e;
    }

    .toggles {
      display: flex;
      gap: 18px;
      font-size: 13px;
      color: #c7c7d9;
    }
    .toggles label { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; }
    .toggles input { accent-color: #f4c20d; cursor: pointer; }

    .controls {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 14px 22px;
    }

    .generate-btn {
      padding: 13px 20px;
      background: linear-gradient(135deg, #e0301e, #f4c20d);
      color: #141414;
      border: 3px solid #141414;
      outline: 1px solid rgba(244, 194, 13, 0.5);
      border-radius: 6px;
      font-family: 'Press Start 2P', 'Courier New', monospace;
      font-size: 10px;
      letter-spacing: 1px;
      cursor: pointer;
      transition: box-shadow 0.2s, transform 0.1s;
    }
    .generate-btn:hover { box-shadow: 0 0 22px rgba(244, 194, 13, 0.5); }
    .generate-btn:active { transform: translateY(1px); }
    .generate-btn:focus-visible { outline: 2px solid #7dd3fc; outline-offset: 3px; }

    .timer {
      display: grid;
      grid-template-columns: auto auto;
      align-items: baseline;
      gap: 4px 10px;
      font-size: 12px;
      color: #9ca3af;
    }
    .timer-value {
      font-family: 'Press Start 2P', 'Courier New', monospace;
      font-size: 12px;
      color: #f4c20d;
      font-variant-numeric: tabular-nums;
    }
    .timer-bar {
      grid-column: 1 / -1;
      height: 4px;
      background: #1e1e40;
      border-radius: 2px;
      overflow: hidden;
    }
    .timer-bar span {
      display: block;
      height: 100%;
      background: linear-gradient(90deg, #f4c20d, #e0301e);
      transition: width 0.5s linear;
    }

    @media (max-width: 560px) {
      .back { position: static; display: inline-block; margin-bottom: 4px; }
      h1 { margin-top: 10px; }
    }
  `]
})
export class NdebeleArtComponent implements OnInit, OnDestroy {
  /** Time between automatic artworks. */
  readonly intervalMs = 2 * 60 * 1000;

  artwork!: NdebeleArtwork;
  showGrid = false;
  showOutlines = true;
  remainingMs = this.intervalMs;

  private nextAt = 0;
  private timerId?: ReturnType<typeof setInterval>;

  constructor(private generator: NdebeleArtGeneratorService) {}

  ngOnInit(): void {
    this.generate();
    this.timerId = setInterval(() => this.tick(), 500);
  }

  ngOnDestroy(): void {
    clearInterval(this.timerId);
  }

  /** Shows a new, different artwork and restarts the countdown. */
  generate(): void {
    this.artwork = this.generator.generate(this.artwork);
    this.nextAt = Date.now() + this.intervalMs;
    this.remainingMs = this.intervalMs;
  }

  get countdown(): string {
    const seconds = Math.ceil(this.remainingMs / 1000);
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  /** Fraction of the interval that has passed (0..1). */
  get progress(): number {
    return 1 - this.remainingMs / this.intervalMs;
  }

  get seedLabel(): string {
    return this.artwork.seed.toString(36).toUpperCase();
  }

  trackBySeed(_: number, art: NdebeleArtwork): number {
    return art.seed;
  }

  private tick(): void {
    this.remainingMs = Math.max(0, this.nextAt - Date.now());
    if (this.remainingMs === 0) {
      this.generate();
    }
  }
}
