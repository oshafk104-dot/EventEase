import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { VenueListComponent } from './components/venues/venue-list.component';
import { EventListComponent } from './components/events/event-list.component';
import { SpeakerListComponent } from './components/speakers/speaker-list.component';
import { SessionTimetableComponent } from './components/sessions/session-timetable.component';
import { RegistrationListComponent } from './components/registrations/registration-list.component';
import { LoginComponent } from './components/login/login.component';
import { authGuard } from './services/auth.service';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent, title: 'Sign in | EventEase' },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard], title: 'Dashboard | EventEase' },
  { path: 'venues', component: VenueListComponent, canActivate: [authGuard], title: 'Venues | EventEase' },
  { path: 'events', component: EventListComponent, canActivate: [authGuard], title: 'Events | EventEase' },
  { path: 'speakers', component: SpeakerListComponent, canActivate: [authGuard], title: 'Speakers | EventEase' },
  { path: 'sessions', component: SessionTimetableComponent, canActivate: [authGuard], title: 'Sessions | EventEase' },
  { path: 'registrations', component: RegistrationListComponent, canActivate: [authGuard], title: 'Registrations | EventEase' },
  { path: '**', redirectTo: 'dashboard' }
];
