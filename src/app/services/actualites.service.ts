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
  published_at?: string;
  updated_at?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ActualitesService {

  private apiUrl = `${environment.apiBaseUrl}/actualites`;

  constructor(private http: HttpClient) {}

  // GET : liste publique (actualités visibles)
  getAllActualites(): Observable<Actualite[]> {
    return this.http.get<Actualite[]>(this.apiUrl);
  }

  // GET : une actualité par son slug (page /actualites/:slug)
  getActualiteBySlug(slug: string): Observable<Actualite> {
    return this.http.get<Actualite>(`${this.apiUrl}/${encodeURIComponent(slug)}`);
  }

  // POST JSON (sans image upload)
  createActualite(payload: Actualite): Observable<Actualite> {
    return this.http.post<Actualite>(this.apiUrl, payload);
  }

  // POST MULTIPART (AVEC IMAGE UPLOAD)
  createActualiteWithUpload(formData: FormData): Observable<Actualite> {
    return this.http.post<Actualite>(this.apiUrl, formData);
  }
}