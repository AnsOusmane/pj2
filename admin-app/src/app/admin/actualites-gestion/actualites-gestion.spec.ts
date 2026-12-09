import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { ActualitesGestionComponent } from './actualites-gestion';

describe('ActualitesGestionComponent', () => {
  let component: ActualitesGestionComponent;
  let fixture: ComponentFixture<ActualitesGestionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActualitesGestionComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(ActualitesGestionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
