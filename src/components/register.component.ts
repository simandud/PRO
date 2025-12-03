import { Component, output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { DbService } from '../services/db.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-[80vh] flex items-center justify-center px-4 relative">
      
      <!-- Geometric Background Elements -->
      <div class="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-500/10 rounded-full blur-[80px] -z-10"></div>
      <div class="absolute bottom-1/4 right-1/4 w-64 h-64 bg-brand-500/10 rounded-full blur-[80px] -z-10"></div>

      <div class="w-full max-w-lg relative">
        
        <!-- Artistic Card -->
        <div class="bg-dark-900/80 backdrop-blur-md border border-white/5 p-8 md:p-12 shadow-2xl relative overflow-hidden clip-angled">
            
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-500 via-purple-500 to-brand-500"></div>

            <div class="text-center mb-10">
                <h2 class="text-3xl md:text-4xl font-bold text-white mb-2 tracking-tight">Join the Collective</h2>
                <p class="text-gray-400 font-light">Claim your space in the infinite gallery.</p>
            </div>

            <!-- Mensaje de error -->
            @if (errorMessage()) {
              <div class="mb-6 bg-red-500/10 border border-red-500/40 text-red-300 text-sm px-4 py-3 rounded-xl text-center">
                {{ errorMessage() }}
              </div>
            }

            <form [formGroup]="regForm" (ngSubmit)="onSubmit()" class="space-y-6">
                
                <!-- Name -->
                <div class="space-y-2 group">
                    <label class="block text-xs uppercase tracking-widest text-gray-500 group-focus-within:text-brand-400 transition-colors">How shall we call you?</label>
                    <input formControlName="name" type="text" 
                        class="w-full bg-transparent border-b border-gray-700 py-2 text-xl text-white placeholder-gray-800 focus:border-brand-500 focus:outline-none transition-colors text-center font-serif"
                        placeholder="Your Alias">
                </div>

                <!-- Email -->
                <div class="space-y-2 group">
                    <label class="block text-xs uppercase tracking-widest text-gray-500 group-focus-within:text-brand-400 transition-colors">Email</label>
                    <input formControlName="email" type="email"
                        class="w-full bg-transparent border-b border-gray-700 py-2 text-sm text-white placeholder-gray-800 focus:border-brand-500 focus:outline-none transition-colors text-center"
                        placeholder="you@example.com">
                </div>

                <!-- Password -->
                <div class="space-y-2 group">
                    <label class="block text-xs uppercase tracking-widest text-gray-500 group-focus-within:text-brand-400 transition-colors">Password</label>
                    <input formControlName="password" type="password"
                        class="w-full bg-transparent border-b border-gray-700 py-2 text-sm text-white placeholder-gray-800 focus:border-brand-500 focus:outline-none transition-colors text-center"
                        placeholder="••••••••">
                </div>

                <!-- Socials (Grid) -->
                <div class="grid grid-cols-2 gap-6">
                  <div class="space-y-2 group">
                       <label class="block text-xs uppercase tracking-widest text-gray-500 group-focus-within:text-pink-400 transition-colors flex items-center gap-2 justify-center">
                         <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                         Instagram
                       </label>
                       <input formControlName="instagram" type="text" 
                          class="w-full bg-transparent border-b border-gray-700 py-2 text-sm text-white placeholder-gray-800 focus:border-pink-500 focus:outline-none transition-colors text-center"
                          placeholder="@username">
                  </div>
                  <div class="space-y-2 group">
                       <label class="block text-xs uppercase tracking-widest text-gray-500 group-focus-within:text-cyan-400 transition-colors flex items-center gap-2 justify-center">
                         <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>
                         TikTok
                       </label>
                       <input formControlName="tiktok" type="text" 
                          class="w-full bg-transparent border-b border-gray-700 py-2 text-sm text-white placeholder-gray-800 focus:border-cyan-500 focus:outline-none transition-colors text-center"
                          placeholder="@username">
                  </div>
                </div>

                <!-- Vision -->
                <div class="space-y-2 group">
                     <label class="block text-xs uppercase tracking-widest text-gray-500 group-focus-within:text-brand-400 transition-colors">What is your creative spark?</label>
                     <textarea formControlName="vision" rows="2"
                        class="w-full bg-transparent border-b border-gray-700 py-2 text-lg text-white placeholder-gray-800 focus:border-brand-500 focus:outline-none transition-colors text-center resize-none"
                        placeholder="Futurism, Chaos, Peace..."></textarea>
                </div>

                <div class="pt-6">
                    <button type="submit" [disabled]="regForm.invalid || isSubmitting()"
                        class="w-full py-4 bg-white text-black font-bold text-lg hover:bg-brand-500 hover:text-white transition-all duration-300 disabled:opacity-20 disabled:cursor-not-allowed clip-button relative group overflow-hidden">
                        <span class="relative z-10">
                          @if (isSubmitting()) { Creating profile... } @else { Manifest Identity }
                        </span>
                        <div class="absolute inset-0 bg-brand-400 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out z-0"></div>
                    </button>
                    
                    <div class="text-center mt-6">
                        <button type="button" (click)="cancel.emit()" class="text-gray-600 hover:text-white text-sm">Just browsing</button>
                    </div>
                </div>

            </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .clip-angled {
      clip-path: polygon(20px 0, 100% 0, 100% calc(100% - 20px), calc(100% - 20px) 100%, 0 100%, 0 20px);
    }
    .clip-button {
      clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);
    }
  `]
})
export class RegisterComponent {
  cancel = output<void>();
  success = output<void>();
  dbService = inject(DbService);

  isSubmitting = signal(false);
  errorMessage = signal('');

  regForm = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(2)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    instagram: new FormControl(''),
    tiktok: new FormControl(''),
    vision: new FormControl('')
  });

  async onSubmit() {
    this.errorMessage.set('');

    if (this.regForm.invalid) {
      return;
    }

    this.isSubmitting.set(true);

    const { name, email, password, instagram, tiktok, vision } = this.regForm.value;

    try {
      // 1️⃣ Guardar en la base de datos real (tabla users)
      const res = await fetch('https://globalecuador.es/api/register.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: name,
          email,
          password
        })
      });

      const data = await res.json();

      if (!data.success) {
        this.errorMessage.set(data.error || 'Register failed.');
        this.isSubmitting.set(false);
        return;
      }

      // 2️⃣ Mantener tu lógica original (perfil creativo en localStorage)
      this.dbService.registerHost(
        name!,
        instagram || '',
        tiktok || '',
        vision || ''
      );

      this.isSubmitting.set(false);
      this.success.emit();

    } catch (err) {
      console.error(err);
      this.errorMessage.set('Connection error while registering. Try again.');
      this.isSubmitting.set(false);
    }
  }
}
