import { Component, OnInit } from '@angular/core';
import { BookingService, StudentBooking } from '../services/booking.service';

@Component({
  selector: 'app-booking',
  standalone: false,
  templateUrl: './booking.html',
  styleUrl: './booking.css'
})
export class BookingComponent implements OnInit {
  bookings: StudentBooking[] = [];
  loading = false;
  error = '';
  notice = '';
  deletingId: string | null = null;

  constructor(private bookingService: BookingService) {}

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
    this.loading = true;
    this.error = '';
    this.bookingService.getBookings().subscribe({
      next: ({ bookings }) => {
        this.bookings = Array.isArray(bookings) ? bookings.filter((entry) => entry && entry.status !== 'cancelled') : [];
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Could not load your bookings.';
        this.loading = false;
      }
    });
  }

  get activeBookings(): StudentBooking[] {
    return this.bookings.filter((booking) => booking.status === 'active' && booking.courseId);
  }

  cancelBooking(id: string): void {
    if (!window.confirm('Cancel this booking?')) {
      return;
    }

    this.deletingId = id;
    this.bookingService.cancelBooking(id).subscribe({
      next: () => {
        this.notice = 'Your booking has been cancelled.';
        this.deletingId = null;
        this.loadBookings();
      },
      error: (err) => {
        this.error = err?.error?.message || 'Could not cancel this booking.';
        this.deletingId = null;
      }
    });
  }
}
