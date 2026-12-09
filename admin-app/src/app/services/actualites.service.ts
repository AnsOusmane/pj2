import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ActualiteMediaItem {
  type: 'image' | 'video';
  url: string;
  source?: 'upload' | 'youtube';
}

export interface Actualite {
  id?: number;
  title: string;
  slug?: string;
  content?: string;
  image_url?: string;
  video_url?: string;
  video?: string;
  media?: ActualiteMediaItem[];
  link?: string;
  is_active?: boolean;
  published_at?: string;
  updated_at?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ActualitesService {

  private apiUrl = `${environment.apiBaseUrl}/actualites`;

  constructor(private http: HttpClient) {}

  // GET public (actualités visibles uniquement)
  getAllActualites(): Observable<Actualite[]> {
    return this.http.get<Actualite[]>(this.apiUrl);
  }

  // GET admin : toutes les actualités (visibles + masquées), pour la gestion.
  getAllForManage(): Observable<Actualite[]> {
    return this.http.get<Actualite[]>(`${this.apiUrl}/manage`);
  }

  // POST JSON (sans image upload)
  createActualite(payload: Actualite): Observable<Actualite> {
    return this.http.post<Actualite>(this.apiUrl, payload);
  }

  // POST MULTIPART (AVEC IMAGE UPLOAD)
  createActualiteWithUpload(formData: FormData): Observable<Actualite> {
    return this.http.post<Actualite>(this.apiUrl, formData);
  }

  // PUT MULTIPART : édition (titre/contenu/lien, remplacement de couverture,
  // ajout de médias). Le slug n'est jamais modifié côté serveur.
  updateActualiteWithUpload(id: number, formData: FormData): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, formData);
  }

  // Affiche / masque une actualité sur le site public.
  setActive(id: number, is_active: boolean): Observable<Actualite> {
    return this.http.patch<Actualite>(`${this.apiUrl}/${id}/active`, { is_active });
  }

  // Suppression définitive.
  delete(id: number): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/${id}`);
  }
}
