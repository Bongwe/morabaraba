import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

interface MoodItem {
  src: string;
  caption: string;
  tag: string;
}

@Component({
  selector: 'app-mood-board',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <header class="header">
        <h1>Team Mood Board</h1>
        <p>Inspiration, references and the feel we're going for.</p>
      </header>

      <div class="filters">
        <button
          *ngFor="let t of tags"
          [class.active]="t === activeTag"
          (click)="activeTag = t"
        >{{ t }}</button>
      </div>

      <main class="board">
        <figure
          *ngFor="let item of filtered"
          class="tile"
          (click)="open(item)"
        >
          <img [src]="item.src" [alt]="item.caption" loading="lazy" />
          <figcaption>
            <span class="caption">{{ item.caption }}</span>
            <span class="tag">{{ item.tag }}</span>
          </figcaption>
        </figure>
      </main>

      <div class="lightbox" *ngIf="selected" (click)="selected = null">
        <figure (click)="$event.stopPropagation()">
          <img [src]="selected.src" [alt]="selected.caption" />
          <figcaption>{{ selected.caption }}</figcaption>
        </figure>
        <button class="close" (click)="selected = null" aria-label="Close">&times;</button>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }

    .page {
      min-height: 100vh;
      background: #ffffff;
      color: #1a1a1a;
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      padding: 56px 32px 80px;
      box-sizing: border-box;
    }

    .header {
      max-width: 1280px;
      margin: 0 auto 28px;
    }

    .header h1 {
      font-size: clamp(32px, 5vw, 56px);
      font-weight: 300;
      letter-spacing: -1px;
      margin: 0 0 8px;
    }

    .header p {
      margin: 0;
      color: #777;
      font-size: 16px;
    }

    .filters {
      max-width: 1280px;
      margin: 0 auto 32px;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .filters button {
      background: #fff;
      border: 1px solid #e2e2e2;
      color: #555;
      padding: 7px 16px;
      border-radius: 999px;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .filters button:hover { border-color: #1a1a1a; color: #1a1a1a; }

    .filters button.active {
      background: #1a1a1a;
      border-color: #1a1a1a;
      color: #fff;
    }

    /* Masonry via CSS columns */
    .board {
      max-width: 1280px;
      margin: 0 auto;
      columns: 4 260px;
      column-gap: 16px;
    }

    .tile {
      position: relative;
      margin: 0 0 16px;
      break-inside: avoid;
      border-radius: 10px;
      overflow: hidden;
      cursor: zoom-in;
      background: #f4f4f4;
    }

    .tile img {
      display: block;
      width: 100%;
      height: auto;
      transition: transform 0.4s ease;
    }

    .tile:hover img { transform: scale(1.03); }

    .tile figcaption {
      position: absolute;
      inset: auto 0 0 0;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 8px;
      padding: 28px 14px 12px;
      background: linear-gradient(transparent, rgba(0, 0, 0, 0.55));
      color: #fff;
      font-size: 13px;
      opacity: 0;
      transition: opacity 0.25s ease;
    }

    .tile:hover figcaption { opacity: 1; }

    .tag {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1px;
      opacity: 0.85;
      white-space: nowrap;
    }

    .lightbox {
      position: fixed;
      inset: 0;
      background: rgba(255, 255, 255, 0.96);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px;
      z-index: 1000;
      cursor: zoom-out;
    }

    .lightbox figure {
      margin: 0;
      max-width: 90vw;
      max-height: 90vh;
      cursor: default;
      text-align: center;
    }

    .lightbox img {
      max-width: 100%;
      max-height: 80vh;
      border-radius: 8px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
    }

    .lightbox figcaption {
      margin-top: 14px;
      color: #555;
      font-size: 14px;
    }

    .close {
      position: absolute;
      top: 20px;
      right: 28px;
      background: none;
      border: none;
      font-size: 36px;
      color: #1a1a1a;
      cursor: pointer;
      line-height: 1;
    }

    @media (max-width: 640px) {
      .page { padding: 32px 16px 56px; }
      .board { columns: 2 140px; column-gap: 10px; }
      .tile { margin-bottom: 10px; }
    }
  `]
})
export class MoodBoardComponent {
  // Filler images — replace `src` with real pictures (e.g. 'assets/mood-board/team-01.jpg').
  items: MoodItem[] = [
    { src: 'https://picsum.photos/seed/team1/600/800',  caption: 'Morning stand-up energy', tag: 'Team' },
    { src: 'https://picsum.photos/seed/team2/600/400',  caption: 'Workspace vibes',         tag: 'Space' },
    { src: 'https://picsum.photos/seed/team3/600/700',  caption: 'Colour inspiration',      tag: 'Colour' },
    { src: 'https://picsum.photos/seed/team4/600/500',  caption: 'Weekend offsite',         tag: 'Team' },
    { src: 'https://picsum.photos/seed/team5/600/900',  caption: 'Texture reference',       tag: 'Texture' },
    { src: 'https://picsum.photos/seed/team6/600/450',  caption: 'Light and shadow',        tag: 'Colour' },
    { src: 'https://picsum.photos/seed/team7/600/650',  caption: 'Celebrating the launch',  tag: 'Team' },
    { src: 'https://picsum.photos/seed/team8/600/400',  caption: 'Where ideas happen',      tag: 'Space' },
    { src: 'https://picsum.photos/seed/team9/600/750',  caption: 'Natural materials',       tag: 'Texture' },
    { src: 'https://picsum.photos/seed/team10/600/500', caption: 'Calm palette',            tag: 'Colour' },
    { src: 'https://picsum.photos/seed/team11/600/850', caption: 'Lunch together',          tag: 'Team' },
    { src: 'https://picsum.photos/seed/team12/600/600', caption: 'Quiet corner',            tag: 'Space' },
  ];

  tags = ['All', ...Array.from(new Set(this.items.map(i => i.tag)))];
  activeTag = 'All';
  selected: MoodItem | null = null;

  get filtered(): MoodItem[] {
    return this.activeTag === 'All' ? this.items : this.items.filter(i => i.tag === this.activeTag);
  }

  open(item: MoodItem) {
    this.selected = item;
  }

  @HostListener('document:keydown.escape')
  close() {
    this.selected = null;
  }
}
