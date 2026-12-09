import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { LatestActualitesComponent } from './latest-actualites';

describe('LatestActualitesComponent', () => {
  let component: LatestActualitesComponent;
  let fixture: ComponentFixture<LatestActualitesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LatestActualitesComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(LatestActualitesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
