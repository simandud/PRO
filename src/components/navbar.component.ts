
import { Component, output, inject } from '@angular/core';
import { DbService } from '../services/db.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule],
  template: `
    <nav class="fixed top-0 left-0 w-full z-50 bg-black/10 backdrop-blur-2xl border-b border-white/5 h-20 flex items-center px-6 md:px-12 justify-between transition-all duration-300">
      <!-- Logo -->
      <div class="flex items-center gap-3 cursor-pointer group" (click)="navigate('home')">
        <div class="w-8 h-8 relative">
           <div class="absolute inset-0 bg-brand-500 blur-xl opacity-40 group-hover:opacity-80 transition-opacity duration-500"></div>
           <div class="relative w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-500/80 to-purple-600/80 backdrop-blur border border-white/20 flex items-center justify-center transform group-hover:rotate-12 transition-transform duration-500">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
           </div>
        </div>
        <span class="font-medium text-lg tracking-tight hidden md:block text-white/90">AIGallery</span>
      </div>

      <!-- Actions -->
      <div class="flex items-center gap-4">
        
        <!-- Host Status Indicator / Dashboard Link -->
        @if (dbService.isHost()) {
           <button (click)="navigate('profile')" 
              class="group flex items-center gap-3 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 pl-2 pr-4 py-1.5 rounded-full transition-all duration-300 backdrop-blur-md">
             <div class="w-6 h-6 rounded-full bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center text-[10px] font-bold text-white shadow-lg shadow-brand-500/20">
               {{ dbService.currentUser()?.name?.charAt(0) }}
             </div>
             <div class="flex flex-col items-start">
               <span class="text-xs font-semibold text-white/90 leading-none group-hover:text-white">{{ dbService.currentUser()?.name }}</span>
               <span class="text-[9px] text-gray-400 uppercase tracking-widest leading-none mt-0.5 group-hover:text-brand-300 transition-colors">Dashboard</span>
             </div>
           </button>
        }

        <button 
          (click)="navigate('home')"
          class="text-gray-400 hover:text-white px-3 py-2 text-sm font-medium transition-colors">
          Gallery
        </button>

        @if (dbService.isHost()) {
          <button 
            (click)="navigate('upload')"
            class="bg-white text-black hover:bg-gray-100 px-5 py-2.5 rounded-full text-sm font-bold transition-all hover:scale-105 shadow-[0_0_20px_rgba(255,255,255,0.15)] flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Upload
          </button>
          
          <button (click)="logout()" class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-gray-400 hover:text-red-400 transition-colors" title="Sign Out">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        } @else {
          <button 
            (click)="navigate('register')"
            class="text-white hover:text-brand-400 px-5 py-2 text-xs font-bold uppercase tracking-widest transition-colors border border-white/20 hover:border-brand-500 rounded-full hover:bg-white/5 backdrop-blur-sm">
            Join Collective
          </button>
        }
      </div>
    </nav>
    <!-- Spacer -->
    <div class="h-24"></div>
  `
})
export class NavbarComponent {
  dbService = inject(DbService);
  routeChange = output<string>();

  navigate(page: string) {
    this.routeChange.emit(page);
  }

  logout() {
    this.dbService.logoutHost();
    this.navigate('home');
  }
}
