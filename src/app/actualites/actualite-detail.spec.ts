import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { ActualiteDetailComponent } from './actualite-detail';

describe('ActualiteDetailComponent', () => {
  let component: ActualiteDetailComponent;
  let fixture: ComponentFixture<ActualiteDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActualiteDetailComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(ActualiteDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
