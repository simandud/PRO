import { Component, signal, output, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { DbService } from '../services/db.service';
import { GeminiService } from '../services/gemini.service';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="min-h-[85vh] flex items-center justify-center px-4 relative">
      <div class="w-full max-w-2xl bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden animate-fade-in-up">
        <div class="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

        <div class="mb-10 relative z-10">
          <div class="flex items-center gap-3 mb-2">
             <div class="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]"></div>
            <span class="text-brand-300 text-xs font-bold uppercase tracking-widest">Secure Uplink</span>
          </div>
          <h1 class="text-4xl font-light text-white mb-2 tracking-tight">New Artifact</h1>
          <p class="text-gray-400 font-light">
            Authenticated as 
            <span class="text-white font-medium">{{ dbService.currentUser()?.name }}</span>.
          </p>
        </div>

        @if (successMessage()) {
          <div class="bg-green-500/10 backdrop-blur border border-green-500/30 text-green-400 p-6 rounded-2xl mb-8 flex items-center justify-between shadow-lg">
            <span class="font-medium">{{ successMessage() }}</span>
            <button class="text-white hover:text-green-300 transition-colors" (click)="goHome.emit()">Return to Gallery</button>
          </div>
        }
        
        @if (errorMessage()) {
          <div class="bg-red-500/10 backdrop-blur border border-red-500/30 text-red-400 p-4 rounded-xl mb-6 text-sm">
            {{ errorMessage() }}
          </div>
        }

        <form [formGroup]="uploadForm" (ngSubmit)="onSubmit()" class="space-y-8 relative z-10">
          <!-- Image Drop Zone -->
          <div class="relative group">
            <input 
              type="file" 
              (change)="onFileSelected($event)" 
              accept="image/*" 
              class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
              [disabled]="isAnalyzing() || isUploading()">
            
            <div class="border border-dashed border-white/20 rounded-2xl p-10 flex flex-col items-center justify-center transition-all duration-300 group-hover:border-brand-500/50 group-hover:bg-white/5"
                 [class.border-brand-500]="previewUrl()">
              
              @if (previewUrl()) {
                <img [src]="previewUrl()" class="max-h-64 rounded-xl shadow-2xl mb-4 object-contain">
                <button 
                  type="button" 
                  class="text-xs text-red-400 hover:text-red-300 z-20 uppercase tracking-widest" 
                  (click)="clearImage($event)">
                  Remove
                </button>
              } @else {
                <div class="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6 text-white/50 group-hover:scale-110 group-hover:text-brand-400 transition-all duration-500">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p class="text-white font-medium">Drop artwork here</p>
                <p class="text-gray-500 text-xs mt-2 uppercase tracking-wide">High Res • PNG • JPG</p>
              }
            </div>
          </div>
          
          @if (isAnalyzing()) {
            <div class="flex items-center gap-4 text-brand-300 animate-pulse bg-brand-500/10 p-4 rounded-xl border border-brand-500/20">
               <svg class="animate-spin h-5 w-5" viewBox="0 0 24 24">
                 <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                 <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
               </svg>
               <span class="text-sm font-medium">Gemini AI is perceiving content...</span>
            </div>
          }

          @if (isUploading()) {
            <div class="flex items-center gap-4 text-brand-300 bg-brand-500/10 p-4 rounded-xl border border-brand-500/20">
               <svg class="animate-spin h-5 w-5" viewBox="0 0 24 24">
                 <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                 <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
               </svg>
               <span class="text-sm font-medium">Uploading artifact to the archive...</span>
            </div>
          }

          <!-- Metadata Fields -->
          <div class="space-y-6">
            <div class="group">
               <label class="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 group-focus-within:text-brand-400 transition-colors">Title</label>
               <input 
                 formControlName="title" 
                 type="text" 
                 class="w-full bg-white/5 border-b border-white/10 py-3 text-xl text-white placeholder-gray-600 focus:border-brand-500 focus:outline-none transition-colors" 
                 placeholder="Generated automatically...">
            </div>

            <div class="group">
               <label class="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 group-focus-within:text-brand-400 transition-colors">Context</label>
               <textarea 
                 formControlName="description" 
                 rows="2" 
                 class="w-full bg-white/5 border-b border-white/10 py-3 text-base text-white placeholder-gray-600 focus:border-brand-500 focus:outline-none transition-colors resize-none" 
                 placeholder="The story behind the pixels...">
               </textarea>
            </div>
            
            <div class="group">
              <label class="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 group-focus-within:text-brand-400 transition-colors">Tags</label>
              <input 
                formControlName="tags" 
                type="text" 
                class="w-full bg-white/5 border-b border-white/10 py-3 text-sm font-mono text-brand-300 placeholder-gray-600 focus:border-brand-500 focus:outline-none transition-colors" 
                placeholder="#cyberpunk #neon">
            </div>
          </div>

          <div class="pt-6 flex justify-end gap-6 border-t border-white/5">
            <button 
              type="button" 
              (click)="goHome.emit()" 
              class="px-4 py-2 text-gray-400 hover:text-white text-sm tracking-wide transition-colors">
              DISCARD
            </button>
            <button 
              type="submit" 
              [disabled]="uploadForm.invalid || isAnalyzing() || isUploading()" 
              class="px-10 py-4 bg-white text-black font-bold rounded-full hover:scale-105 shadow-[0_0_30px_rgba(255,255,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300">
              PUBLISH
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .animate-fade-in-up {
      animation: fadeInUp 0.6s ease-out forwards;
      opacity: 0;
      transform: translateY(20px);
    }
    @keyframes fadeInUp {
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class UploadComponent implements OnInit {
  goHome = output<void>();
  dbService = inject(DbService);
  geminiService = inject(GeminiService);
  
  uploadForm = new FormGroup({
    title: new FormControl('', Validators.required),
    description: new FormControl(''),
    tags: new FormControl('')
  });

  previewUrl = signal<string | null>(null);
  imgWidth = 0;
  imgHeight = 0;
  isAnalyzing = signal(false);
  isUploading = signal(false);
  successMessage = signal('');
  errorMessage = signal('');

  private selectedFile: File | null = null;

  ngOnInit() {
    if (!this.dbService.isHost()) {
      this.goHome.emit();
    }
  }

  async onFileSelected(event: any) {
    this.errorMessage.set('');
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;

      this.isAnalyzing.set(true);
      try {
        const compressedDataUrl = await this.compressImage(file);
        this.previewUrl.set(compressedDataUrl);

        const img = new Image();
        img.src = compressedDataUrl;
        img.onload = () => {
          this.imgWidth = img.width;
          this.imgHeight = img.height;
        };
        
        const analysis = await this.geminiService.analyzeImage(compressedDataUrl);
        
        this.uploadForm.patchValue({
          title: analysis.title,
          description: analysis.description,
          tags: analysis.tags.join(', ')
        });

      } catch (err) {
        console.error('Processing error:', err);
        this.errorMessage.set('Failed to process image. Try a smaller file.');
      } finally {
        this.isAnalyzing.set(false);
      }
    }
  }

  compressImage(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event: any) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          
          const MAX_WIDTH = 1000;
          const MAX_HEIGHT = 1000;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          ctx?.drawImage(img, 0, 0, width, height);
          
          resolve(canvas.toDataURL('image/jpeg', 0.7));
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  }

  clearImage(e: Event) {
    e.stopPropagation();
    e.preventDefault();
    this.previewUrl.set(null);
    this.selectedFile = null;
    this.uploadForm.reset();
  }

  async onSubmit() {
    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.uploadForm.invalid || !this.previewUrl()) return;

    const currentUser = this.dbService.currentUser();
    if (!currentUser) {
      this.errorMessage.set('No authenticated user.');
      return;
    }

    if (!this.selectedFile) {
      this.errorMessage.set('Please select an image file.');
      return;
    }

    const val = this.uploadForm.value as {
      title: string;
      description: string | null;
      tags: string | null;
    };

    const tagsArray = val.tags ? val.tags.split(',').map(t => t.trim()) : [];

    try {
      this.isUploading.set(true);

      // 1️⃣ Subir archivo físico a Hostinger
      const formData = new FormData();
      formData.append('file', this.selectedFile);
      formData.append('user_id', currentUser.id_creator.toString());

      const res = await fetch('https://globalecuador.es/api/upload_image.php', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();

      if (!data.success) {
        console.error('Upload error:', data);
        this.errorMessage.set('Failed to upload file to server.');
        this.isUploading.set(false);
        return;
      }

      // URL final
      const imageUrl = data.url.startsWith('http')
        ? data.url
        : `https://globalecuador.es${data.url}`;

      // 2️⃣ Guardar metadata en la base de datos real
      console.log('currentUser en onSubmit:', currentUser);
console.log("ID QUE ESTOY ENVIANDO:", currentUser.id_creator);

const metaRes = await fetch('https://globalecuador.es/api/save_image.php', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    user_id: currentUser.id_creator,   // nombre correcto
    image_url: imageUrl,                  // nombre correcto
    title: val.title!,
    description: val.description || '',
    tags: tagsArray.join(','),
    width: this.imgWidth,
    height: this.imgHeight
  })
});
      // Leer texto primero por si no es JSON válido
      const rawText = await metaRes.text();
      let metaData: any;

      try {
        metaData = JSON.parse(rawText);
      } catch (e) {
        console.error('save_image.php devolvió algo que NO es JSON:', rawText);
        this.errorMessage.set('Failed to save artifact. Server error (invalid JSON).');
        this.isUploading.set(false);
        return;
      }

      if (!metaRes.ok || !metaData.success) {
        console.error('DB save error:', metaData);
        this.errorMessage.set('File uploaded but DB save failed.');
        this.isUploading.set(false);
        return;
      }

      // 3️⃣ Mantener cache local para la galería
      this.dbService.uploadImage({
        id_creator: currentUser.id_creator,
        url: imageUrl,
        title: val.title!,
        description: val.description || '',
        tags: tagsArray,
        width: this.imgWidth,
        height: this.imgHeight
      });

      this.successMessage.set('Artifact successfully archived.');
      this.isUploading.set(false);

      setTimeout(() => {
        this.goHome.emit();
      }, 1500);

    } catch (err: any) {
      console.error(err);
      this.isUploading.set(false);
      if (err.name === 'QuotaExceededError') {
        this.errorMessage.set('Storage Full! The browser cannot store more images in this demo mode.');
      } else {
        this.errorMessage.set('Failed to save artifact. Please try again.');
      }
    }
  }
}
