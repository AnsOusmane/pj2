import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { ActualitesListComponent } from './actualites-list';

describe('ActualitesListComponent', () => {
  let component: ActualitesListComponent;
  let fixture: ComponentFixture<ActualitesListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActualitesListComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(ActualitesListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
