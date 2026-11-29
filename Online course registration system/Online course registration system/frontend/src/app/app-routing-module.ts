import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Courses } from './courses/courses';
import { CourseDetail } from './courses/course-detail/course-detail';
import { Profile } from './pages/profile/profile';
import { RegisterComponent } from './register/register';
import { LoginComponent } from './login/login';
import { AdminComponent } from './admin/admin';
import { AdminGuard } from './admin/admin.guard';
import { StudentGuard } from './student-dashboard/student.guard';
import { StudentDashboardComponent } from './student-dashboard/student-dashboard';
import { CatalogGuard } from './courses/catalog.guard';
import { BookingComponent } from './booking/booking';
import { PaymentComponent } from './payment/payment';

const routes: Routes = [
  { path: 'student', component: StudentDashboardComponent, canActivate: [StudentGuard] },
  { path: 'bookings', component: BookingComponent, canActivate: [StudentGuard] },
  { path: 'payment/:id', component: PaymentComponent, canActivate: [StudentGuard] },
  { path: 'courses', component: Courses, canActivate: [CatalogGuard] },
  { path: 'courses/:id', component: CourseDetail, canActivate: [CatalogGuard] },
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent, data: { expectedRole: 'student' } },
  { path: 'admin/login', component: LoginComponent, data: { expectedRole: 'admin' } },
  {
    path: 'admin/register',
    component: RegisterComponent,
    canActivate: [AdminGuard],
    data: { adminRegistration: true }
  },
  { path: 'admin', component: AdminComponent, canActivate: [AdminGuard] },
  {
    path: '',
    redirectTo: 'courses',
    pathMatch: 'full'
  },
  {
    path: 'profile',
    component: Profile,
    canActivate: [StudentGuard]
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
