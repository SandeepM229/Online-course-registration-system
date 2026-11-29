import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { Courses } from './courses/courses';
import { CourseDetail } from './courses/course-detail/course-detail';
import { Navbar } from './components/navbar/navbar';
import { Profile } from './pages/profile/profile';
import { RegisterComponent } from './register/register';
import { LoginComponent } from './login/login';
import { AdminComponent } from './admin/admin';
import { StudentDashboardComponent } from './student-dashboard/student-dashboard';
import { BookingComponent } from './booking/booking';
import { PaymentComponent } from './payment/payment';

@NgModule({
  declarations: [
    App,
    Courses,
    CourseDetail,
    Navbar,
    Profile,
    RegisterComponent,
    LoginComponent,
    AdminComponent,
    StudentDashboardComponent,
    BookingComponent,
    PaymentComponent
  ],

  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule
  ],

  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient()
  ],

  bootstrap: [
    App
  ]
})
export class AppModule {}
