import { Injectable, signal, computed } from '@angular/core';

export interface Creator {
  id_creator: string;
  name: string;
  instagram?: string;
  tiktok?: string;
  vision?: string;
  joinedAt: string;
}

export interface ArtImage {
  id_image: string;
  id_creator: string;
  url: string;
  title: string;
  description: string;
  tags: string[];
  uploadedAt: string;
  downloads: number;
  favorites: number;
  width: number;
  height: number;
  isFavorite?: boolean;
  shapeVariant?: number;
}

@Injectable({
  providedIn: 'root'
})
export class DbService {
  // 🔹 Claves localStorage (las seguimos usando como cache + favoritos)
  private readonly STORAGE_KEY_IMAGES = 'ai_art_images_v2';
  private readonly STORAGE_KEY_CREATORS = 'ai_art_creators_v2';
  private readonly STORAGE_KEY_FAVORITES = 'ai_art_favorites_v2';
  private readonly STORAGE_KEY_CURRENT_USER_ID = 'ai_art_current_user_id_v2';

  // 🔹 Endpoint base de tu API en Hostinger
  private readonly API_BASE = 'https://globalecuador.es/api/';

  // 🔹 Estado en memoria (global para toda la app)
  currentUser = signal<Creator | null>(null);
  isHost = computed(() => !!this.currentUser());
  imagesSignal = signal<ArtImage[]>([]);   // <── aquí guardamos TODAS las imágenes globales

  // Mock inicial (por si el servidor falla)
  private initialImages: ArtImage[] = [
    {
      id_image: 'img_001',
      id_creator: 'creator_sys',
      url: 'https://picsum.photos/600/800?random=1',
      title: 'Neon Cyberpunk City',
      description: 'A futuristic cityscape glowing with neon lights in the rain.',
      tags: ['cyberpunk', 'city', 'neon', 'scifi'],
      uploadedAt: new Date().toISOString(),
      downloads: 120,
      favorites: 45,
      width: 600,
      height: 800,
      shapeVariant: 1
    },
    {
      id_image: 'img_002',
      id_creator: 'creator_sys',
      url: 'https://picsum.photos/600/600?random=2',
      title: 'Abstract Geometric Mind',
      description: 'Complex geometry representing neural networks.',
      tags: ['abstract', 'geometry', 'mind'],
      uploadedAt: new Date().toISOString(),
      downloads: 85,
      favorites: 20,
      width: 600,
      height: 600,
      shapeVariant: 2
    },
    {
      id_image: 'img_003',
      id_creator: 'creator_sys',
      url: 'https://picsum.photos/600/900?random=3',
      title: 'Ethereal Forest',
      description: 'A mystical forest with glowing mushrooms and fog.',
      tags: ['nature', 'fantasy', 'forest'],
      uploadedAt: new Date().toISOString(),
      downloads: 300,
      favorites: 150,
      width: 600,
      height: 900,
      shapeVariant: 3
    }
  ];

  constructor() {
    this.initializeDb();
    this.restoreSession();
  }

  // ----------------------------------------------------------------
  // Inicialización local (fallback)
  // ----------------------------------------------------------------
  private initializeDb() {
    try {
      if (!localStorage.getItem(this.STORAGE_KEY_IMAGES)) {
        localStorage.setItem(this.STORAGE_KEY_IMAGES, JSON.stringify(this.initialImages));
      }
      if (!localStorage.getItem(this.STORAGE_KEY_CREATORS)) {
        const sysCreator: Creator = {
          id_creator: 'creator_sys',
          name: 'AI System',
          instagram: 'ai_art_sys',
          joinedAt: new Date().toISOString()
        };
        localStorage.setItem(this.STORAGE_KEY_CREATORS, JSON.stringify([sysCreator]));
      }
      if (!localStorage.getItem(this.STORAGE_KEY_FAVORITES)) {
        localStorage.setItem(this.STORAGE_KEY_FAVORITES, JSON.stringify([]));
      }
    } catch (e) {
      console.warn('Storage initialization failed (likely quota). Starting ephemeral mode.');
    }
  }

  private restoreSession() {
    const userId = localStorage.getItem(this.STORAGE_KEY_CURRENT_USER_ID);
    if (userId) {
      const creator = this.getCreatorById(userId);
      if (creator) {
        this.currentUser.set(creator);
      } else {
        localStorage.removeItem(this.STORAGE_KEY_CURRENT_USER_ID);
      }
    }
  }

  // ----------------------------------------------------------------
  // 🔹 Cargar imágenes GLOBALES desde la BD
  // ----------------------------------------------------------------
  async loadImagesFromServer(): Promise<void> {
    try {
      const res = await fetch(this.API_BASE + 'get_images.php', {
        method: 'GET'
      });

      const raw = await res.text();
      let data: any;
      try {
        data = JSON.parse(raw);
      } catch (e) {
        console.error('get_images.php devolvió JSON inválido:', raw);
        return;
      }

      if (!data.success) {
        console.error('Error desde get_images.php:', data.error);
        return;
      }

      const serverImages = data.images as any[];
      const favs = this.getFavoritesIds();

      const mapped: ArtImage[] = serverImages.map((img: any) => ({
        id_image: String(img.id),
        id_creator: img.user_id,
        url: img.image_url,
        title: img.title ?? '',
        description: img.description ?? '',
        tags: (img.tags ?? '')
          .split(',')
          .map((t: string) => t.trim())
          .filter((t: string) => t.length > 0),
        uploadedAt: img.created_at ?? new Date().toISOString(),
        downloads: Number(img.downloads ?? 0),
        favorites: Number(img.favorites ?? 0),
        width: Number(img.width ?? 0),
        height: Number(img.height ?? 0),
        isFavorite: favs.includes(String(img.id)),
        shapeVariant: Math.floor(Math.random() * 6) + 1
      }));

      const ordered = mapped.sort(
        (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      );

      // Guardamos en el signal global
      this.imagesSignal.set(ordered);

      // Cache local opcional
      const toSave = ordered.map(({ isFavorite, ...rest }) => rest);
      this.safeSave(this.STORAGE_KEY_IMAGES, toSave);

    } catch (err) {
      console.error('Error cargando imágenes desde el servidor', err);
    }
  }

  // ----------------------------------------------------------------
  // 🔹 SYNC helpers (los dejamos por si los usas)
  // ----------------------------------------------------------------
  private syncCreatorToServer(creator: Creator) {
    fetch(this.API_BASE + 'sync_creator.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(creator)
    }).catch(err => console.error('Sync creator failed', err));
  }

  private syncImageToServer(image: ArtImage) {
    fetch(this.API_BASE + 'sync_image.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(image)
    }).catch(err => console.error('Sync image failed', err));
  }

  // ----------------------------------------------------------------
  // AUTH / HOST LOGIC (aún local, si sigues usándolo)
  // ----------------------------------------------------------------
  registerHost(name: string, instagram: string, tiktok: string, vision: string): Creator {
    const creators = this.getAllCreators();

    const newCreator: Creator = {
      id_creator: 'host_' + Math.random().toString(36).substr(2, 9),
      name,
      instagram,
      tiktok,
      vision,
      joinedAt: new Date().toISOString()
    };

    creators.push(newCreator);
    this.safeSave(this.STORAGE_KEY_CREATORS, creators);

    this.currentUser.set(newCreator);
    localStorage.setItem(this.STORAGE_KEY_CURRENT_USER_ID, newCreator.id_creator);

    this.syncCreatorToServer(newCreator);

    return newCreator;
  }

  logoutHost() {
    this.currentUser.set(null);
    localStorage.removeItem(this.STORAGE_KEY_CURRENT_USER_ID);
  }

  // ----------------------------------------------------------------
  // GETTERS
  // ----------------------------------------------------------------
  getAllImages(): ArtImage[] {
    // 1) Si ya tenemos imágenes en el signal (cargadas del server), devolvemos eso.
    const fromSignal = this.imagesSignal();
    if (fromSignal.length > 0) return fromSignal;

    // 2) Si aún no se ha llamado a loadImagesFromServer, usamos cache local (fallback)
    const imagesStr = localStorage.getItem(this.STORAGE_KEY_IMAGES);
    const images: ArtImage[] = imagesStr ? JSON.parse(imagesStr) : [];
    const favorites = this.getFavoritesIds();

    const withRuntimeProps = images.map(img => ({
      ...img,
      shapeVariant: img.shapeVariant !== undefined
        ? img.shapeVariant
        : Math.floor(Math.random() * 6) + 1,
      isFavorite: favorites.includes(img.id_image)
    }))
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());

    this.imagesSignal.set(withRuntimeProps);
    return withRuntimeProps;
  }

  getImagesByCreator(creatorId: string): ArtImage[] {
    return this.getAllImages().filter(img => img.id_creator === creatorId);
  }

  private getAllCreators(): Creator[] {
    const creatorsStr = localStorage.getItem(this.STORAGE_KEY_CREATORS);
    return creatorsStr ? JSON.parse(creatorsStr) : [];
  }

  getCreatorById(id: string): Creator | undefined {
    return this.getAllCreators().find(c => c.id_creator === id);
  }

  getFavoritesIds(): string[] {
    const favsStr = localStorage.getItem(this.STORAGE_KEY_FAVORITES);
    return favsStr ? JSON.parse(favsStr) : [];
  }

  // ----------------------------------------------------------------
  // ACTIONS
  // ----------------------------------------------------------------
  uploadImage(
    image: Omit<ArtImage, 'id_image' | 'uploadedAt' | 'downloads' | 'favorites'>
  ): ArtImage {
    const currentList = this.getAllImages();

    const newImage: ArtImage = {
      ...image,
      id_image: 'img_' + Math.random().toString(36).substr(2, 9),
      uploadedAt: new Date().toISOString(),
      downloads: 0,
      favorites: 0,
      isFavorite: false,
      shapeVariant: Math.floor(Math.random() * 6) + 1
    };

    const updated = [newImage, ...currentList];

    // Actualizamos signal global
    this.imagesSignal.set(updated);

    // Guardamos cache (sin isFavorite)
    const toSave = updated.map(({ isFavorite, ...rest }) => rest);
    this.safeSave(this.STORAGE_KEY_IMAGES, toSave);

    // También se sincroniza con el backend si quieres
    this.syncImageToServer(newImage);

    return newImage;
  }

  toggleFavorite(imageId: string): boolean {
    const favs = this.getFavoritesIds();
    const index = favs.indexOf(imageId);
    let isFav = false;

    if (index > -1) {
      favs.splice(index, 1);
      isFav = false;
    } else {
      favs.push(imageId);
      isFav = true;
    }
    this.safeSave(this.STORAGE_KEY_FAVORITES, favs);

    const images = this.getAllImages().map(img =>
      img.id_image === imageId ? { ...img, favorites: img.favorites + (isFav ? 1 : -1), isFavorite: isFav } : img
    );

    this.imagesSignal.set(images);
    const toSave = images.map(({ isFavorite, ...rest }) => rest);
    this.safeSave(this.STORAGE_KEY_IMAGES, toSave);

    return isFav;
  }

  incrementDownload(imageId: string) {
    const images = this.getAllImages().map(img =>
      img.id_image === imageId ? { ...img, downloads: img.downloads + 1 } : img
    );
    this.imagesSignal.set(images);
    const toSave = images.map(({ isFavorite, ...rest }) => rest);
    this.safeSave(this.STORAGE_KEY_IMAGES, toSave);
  }

  // ----------------------------------------------------------------
  // LocalStorage wrapper
  // ----------------------------------------------------------------
  private safeSave(key: string, data: any) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e: any) {
      if (e.name === 'QuotaExceededError' || e.code === 22) {
        console.error('LocalStorage Limit Reached', e);
        throw e;
      } else {
        console.error('LocalStorage Save Error', e);
      }
    }
  }
}
