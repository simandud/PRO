
import { Component, input, output, signal, effect, ElementRef, ViewChild } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ArtImage, DbService, Creator } from '../services/db.service';

@Component({
  selector: 'app-image-modal',
  imports: [CommonModule, DatePipe],
  template: `
    @if (image()) {
      <div class="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-sm animate-fade-in" (click)="close.emit()">
        
        <!-- Close Button -->
        <button class="absolute top-6 left-6 z-[110] p-3 bg-black/50 rounded-full hover:bg-white/20 transition-colors text-white" (click)="close.emit()">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div class="flex w-full h-full" (click)="$event.stopPropagation()">
          
          <!-- Left: Image Area -->
          <div class="flex-1 relative flex items-center justify-center overflow-hidden bg-black cursor-grab active:cursor-grabbing"
               (mousedown)="startDrag($event)"
               (mousemove)="onDrag($event)"
               (mouseup)="endDrag()"
               (mouseleave)="endDrag()"
               (wheel)="onWheel($event)">
            
            <img 
              [src]="image()!.url" 
              class="max-h-full max-w-full transition-transform duration-100 ease-out object-contain select-none"
              [style.transform]="'translate(' + posX() + 'px, ' + posY() + 'px) scale(' + scale() + ')'"
              draggable="false"
              alt="Detail view">
              
            <!-- Zoom Controls Overlay -->
            <div class="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 bg-dark-800/80 backdrop-blur rounded-full px-4 py-2 border border-white/10 shadow-xl">
              <button (click)="zoomOut()" class="p-2 hover:text-brand-400"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"/></svg></button>
              <span class="text-sm font-mono w-12 text-center my-auto">{{ (scale() * 100).toFixed(0) }}%</span>
              <button (click)="zoomIn()" class="p-2 hover:text-brand-400"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg></button>
              <div class="w-px bg-white/20 mx-1"></div>
               <button (click)="resetZoom()" class="p-2 text-xs uppercase tracking-wider font-semibold hover:text-white text-gray-400">Reset</button>
            </div>
          </div>

          <!-- Right: Details Sidebar (Desktop) -->
          <div class="w-[360px] bg-dark-900 border-l border-white/5 p-6 flex flex-col gap-6 overflow-y-auto hidden md:flex shadow-2xl z-20">
            <!-- Header -->
            <div>
              <h2 class="text-2xl font-bold leading-tight mb-2 text-white">{{ image()!.title || 'Untitled' }}</h2>
              <div class="flex items-center gap-3 mt-4 p-3 bg-dark-800 rounded-lg border border-white/5">
                <div class="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-brand-500 flex items-center justify-center text-white font-bold text-lg">
                  {{ creator()?.name?.charAt(0) || '?' }}
                </div>
                <div>
                  <p class="font-medium text-white">{{ creator()?.name || 'Unknown' }}</p>
                  <a [href]="creator()?.contact" target="_blank" class="text-xs text-brand-400 hover:underline truncate block max-w-[180px]">{{ creator()?.contact }}</a>
                </div>
              </div>
            </div>

            <!-- Description -->
            @if(image()!.description) {
              <p class="text-gray-300 leading-relaxed text-sm">
                {{ image()!.description }}
              </p>
            }

            <!-- Tags -->
            <div class="flex flex-wrap gap-2">
              @for (tag of image()!.tags; track tag) {
                <span class="px-3 py-1 bg-dark-800 hover:bg-dark-700 text-gray-300 text-xs rounded-full border border-white/5 transition-colors cursor-pointer">#{{ tag }}</span>
              }
            </div>

            <!-- Stats & Meta -->
            <div class="mt-auto pt-6 border-t border-white/10 space-y-4">
              <div class="grid grid-cols-2 gap-4 text-center">
                 <div class="bg-dark-800 p-2 rounded">
                    <div class="text-xl font-bold text-white">{{ image()!.downloads }}</div>
                    <div class="text-xs text-gray-500 uppercase tracking-widest">Downloads</div>
                 </div>
                 <div class="bg-dark-800 p-2 rounded">
                    <div class="text-xl font-bold text-white">{{ image()!.favorites }}</div>
                    <div class="text-xs text-gray-500 uppercase tracking-widest">Saves</div>
                 </div>
              </div>
              
              <div class="text-xs text-gray-500 text-center">
                Uploaded {{ image()!.uploadedAt | date:'mediumDate' }}
              </div>

              <!-- Actions -->
              <div class="flex flex-col gap-3">
                 <button (click)="toggleFav()" 
                  [class]="isFav() ? 'bg-red-500/10 text-red-500 border-red-500/50' : 'bg-dark-800 text-white border-white/10 hover:bg-dark-700'"
                  class="w-full py-3 rounded-lg font-semibold border flex items-center justify-center gap-2 transition-all">
                   <svg xmlns="http://www.w3.org/2000/svg" [class]="isFav() ? 'fill-current' : 'fill-none'" class="w-5 h-5" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                   </svg>
                   {{ isFav() ? 'Saved to Favorites' : 'Save to Favorites' }}
                 </button>
                 
                 <button (click)="download()" class="w-full py-3 rounded-lg bg-white text-black font-bold hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download High-Res
                 </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Mobile Info Sheet (Only visible on small screens) -->
        <div class="absolute bottom-0 left-0 w-full bg-dark-900 rounded-t-2xl p-6 md:hidden z-30 max-h-[40vh] overflow-y-auto">
             <div class="flex justify-between items-start mb-4">
               <h2 class="text-xl font-bold text-white">{{ image()!.title }}</h2>
               <button (click)="download()" class="bg-white text-black p-2 rounded-full"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg></button>
             </div>
             <p class="text-sm text-gray-400 mb-4">{{ image()!.description }}</p>
             <button (click)="toggleFav()" class="w-full py-2 border border-white/10 rounded-lg text-sm font-medium text-white mb-8">
               {{ isFav() ? 'Saved' : 'Save to Favorites' }}
             </button>
        </div>

      </div>
    }
  `,
  styles: [`
    .animate-fade-in { animation: fadeIn 0.2s ease-out; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  `]
})
export class ImageModalComponent {
  image = input<ArtImage | null>(null);
  close = output<void>();

  creator = signal<Creator | undefined>(undefined);
  isFav = signal(false);

  // Zoom/Pan State
  scale = signal(1);
  posX = signal(0);
  posY = signal(0);
  isDragging = false;
  startX = 0;
  startY = 0;

  constructor(private dbService: DbService) {
    effect(() => {
      const img = this.image();
      if (img) {
        this.creator.set(this.dbService.getCreatorById(img.id_creator));
        this.isFav.set(!!img.isFavorite);
        this.resetZoom();
      }
    });
  }

  toggleFav() {
    if (this.image()) {
      const newState = this.dbService.toggleFavorite(this.image()!.id_image);
      this.isFav.set(newState);
    }
  }

  download() {
    if(!this.image()) return;
    
    // Create fake link
    const link = document.createElement('a');
    link.href = this.image()!.url;
    link.download = `AI_Art_${this.image()!.id_image}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    this.dbService.incrementDownload(this.image()!.id_image);
  }

  // --- Zoom Logic ---
  zoomIn() { this.scale.update(s => Math.min(s + 0.5, 5)); }
  zoomOut() { this.scale.update(s => Math.max(s - 0.5, 0.5)); }
  resetZoom() { 
    this.scale.set(1); 
    this.posX.set(0); 
    this.posY.set(0); 
  }

  onWheel(e: WheelEvent) {
    e.preventDefault();
    const delta = e.deltaY * -0.001;
    const newScale = Math.min(Math.max(0.5, this.scale() + delta), 5);
    this.scale.set(newScale);
  }

  startDrag(e: MouseEvent) {
    if (this.scale() > 1) {
        this.isDragging = true;
        this.startX = e.clientX - this.posX();
        this.startY = e.clientY - this.posY();
    }
  }

  onDrag(e: MouseEvent) {
    if (!this.isDragging) return;
    e.preventDefault();
    this.posX.set(e.clientX - this.startX);
    this.posY.set(e.clientY - this.startY);
  }

  endDrag() {
    this.isDragging = false;
  }
}
