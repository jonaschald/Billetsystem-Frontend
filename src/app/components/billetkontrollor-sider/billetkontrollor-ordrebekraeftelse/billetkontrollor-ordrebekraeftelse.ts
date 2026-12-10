import { Component, computed, inject, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import ForestillingService from '../../../services/forestilling-service';

// Beskriver en valgt plads i bestillingen
interface BookingSeat {
  id: string;
  row: string;
  number: number;
  category: 'A' | 'B' | 'C';
  price: number;
}

// Beskriver billetkontrollørens bestilling
interface BookingData {
  seats: BookingSeat[];
  voksenAntal: number;
  boernAntal: number;
  samletBeloeb: number;
  kundeNavn: string;
  kundeEmail: string;
  kundeTelefon: string;
  bestillingsNummer: string;
}

// Definerer billetkontrollørens ordrebekræftelsesside
@Component({
  selector: 'app-billetkontrollor-ordrebekraeftelse',
  standalone: true,
  imports: [DatePipe, RouterLink],
  styleUrl: './billetkontrollor-ordrebekraeftelse.css',
  templateUrl: './billetkontrollor-ordrebekraeftelse.html',
})
export class BilletkontrollorOrdrebekraeftelse implements OnInit {
  private forestillingService = inject(ForestillingService);
  private route = inject(ActivatedRoute);

  readonly forestilling = this.forestillingService.readonlyForestillingDetaljer;
  readonly loading = this.forestillingService.readonlyLoading;
  readonly error = this.forestillingService.readonlyError;

  readonly forestillingId = Number(this.route.snapshot.paramMap.get('forestillingId'));

  readonly opfoerelseId = Number(this.route.snapshot.paramMap.get('opfoerelseId'));

  readonly valgtOpfoerelse = computed(
    () =>
      this.forestilling()?.opfoerelser?.find((opfoerelse) => opfoerelse.id === this.opfoerelseId) ??
      null,
  );

  bestilling: BookingData | null = null;

  // Henter forestillingen og bestillingen
  ngOnInit(): void {
    if (this.forestillingId > 0) {
      this.forestillingService.loadDetaljer(this.forestillingId);
    }

    this.loadBookingData();
  }

  // Henter bestillingen fra sessionen
  loadBookingData(): void {
    const savedBooking = sessionStorage.getItem('billetkontrollorBooking');

    if (!savedBooking) {
      return;
    }

    try {
      const booking = JSON.parse(savedBooking) as BookingData;

      if (
        !booking.bestillingsNummer ||
        !booking.kundeNavn ||
        !booking.kundeEmail ||
        !booking.kundeTelefon
      ) {
        return;
      }

      this.bestilling = booking;
    } catch {
      this.bestilling = null;
    }
  }

  // Beskytter tekst mod HTML-kode
  private escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (char) => {
      const entities: { [key: string]: string } = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      };

      return entities[char];
    });
  }

  // Opretter en PDF-venlig bekræftelse via browserens printfunktion
  downloadConfirmation(): void {
    if (!this.bestilling) {
      return;
    }

    const booking = this.bestilling;
    const opfoerelse = this.valgtOpfoerelse();
    const printWindow = window.open('', '_blank');

    if (!printWindow) {
      alert('Tillad pop op-vinduer for at gemme bekræftelsen.');
      return;
    }

    const seats = booking.seats
      .map(
        (seat) => `
          <tr>
            <td>${this.escapeHtml(seat.row)}</td>
            <td>${seat.number}</td>
            <td>${this.escapeHtml(seat.category)}</td>
            <td>${seat.price} kr.</td>
          </tr>
        `,
      )
      .join('');

    const bookingNumber = this.escapeHtml(booking.bestillingsNummer);
    const customerName = this.escapeHtml(booking.kundeNavn);
    const customerEmail = this.escapeHtml(booking.kundeEmail);
    const customerPhone = this.escapeHtml(booking.kundeTelefon);
    const title = this.escapeHtml(this.forestilling()?.titel ?? 'Ikke angivet');
    const date = opfoerelse
      ? this.escapeHtml(new Date(opfoerelse.dato).toLocaleDateString('da-DK'))
      : 'Ikke angivet';
    const time = this.escapeHtml(opfoerelse?.tid ?? 'Ikke angivet');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="da">
      <head>
        <meta charset="UTF-8">
        <title>Ordrebekræftelse - ${bookingNumber}</title>

        <style>
          body {
            font-family: Arial, sans-serif;
            color: #35101b;
            margin: 40px;
            background: #fff;
          }

          .header {
            text-align: center;
            border-bottom: 3px solid #c69b50;
            padding-bottom: 20px;
          }

          .header h1 {
            color: #6b182d;
            margin-bottom: 5px;
          }

          .booking-number {
            text-align: center;
            background: #f5eee3;
            padding: 15px;
            margin: 25px 0;
            font-size: 18px;
          }

          h2 {
            color: #6b182d;
            border-bottom: 1px solid #c69b50;
            padding-bottom: 8px;
            margin-top: 30px;
          }

          .info p {
            margin: 10px 0;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
          }

          th, td {
            border: 1px solid #ddd;
            padding: 12px;
            text-align: left;
          }

          th {
            background: #6b182d;
            color: white;
          }

          .total {
            margin-top: 30px;
            padding: 20px;
            background: #f5eee3;
            text-align: right;
            font-size: 22px;
            font-weight: bold;
          }

          .footer {
            margin-top: 50px;
            text-align: center;
            color: #777;
            font-size: 13px;
          }

          @media print {
            body {
              margin: 20px;
            }
          }
        </style>
      </head>

      <body>
        <header class="header">
          <h1>Det Kongelige Lille Teater</h1>
          <p>Ordrebekræftelse</p>
        </header>

        <div class="booking-number">
          <strong>Bestillingsnummer: ${bookingNumber}</strong>
        </div>

        <section class="info">
          <h2>Bestillingsinformation</h2>
          <p><strong>Forestilling:</strong> ${title}</p>
          <p><strong>Dato:</strong> ${date}</p>
          <p><strong>Tidspunkt:</strong> ${time}</p>
        </section>

        <section class="info">
          <h2>Kundeinformation</h2>
          <p><strong>Navn:</strong> ${customerName}</p>
          <p><strong>E-mail:</strong> ${customerEmail}</p>
          <p><strong>Telefon:</strong> ${customerPhone}</p>
        </section>

        <section>
          <h2>Billetinformation</h2>
          <p><strong>Voksenbilletter:</strong> ${booking.voksenAntal}</p>
          <p><strong>Børnebilletter:</strong> ${booking.boernAntal}</p>
          <p><strong>Antal billetter:</strong> ${booking.voksenAntal + booking.boernAntal}</p>

          <h3>Valgte pladser</h3>

          <table>
            <thead>
              <tr>
                <th>Række</th>
                <th>Plads</th>
                <th>Kategori</th>
                <th>Pris</th>
              </tr>
            </thead>
            <tbody>
              ${seats}
            </tbody>
          </table>
        </section>

        <div class="total">
          Samlet pris: ${booking.samletBeloeb} kr.
        </div>

        <footer class="footer">
          Tak for din bestilling!<br>
          Det Kongelige Lille Teater
        </footer>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `);

    printWindow.document.close();
  }
}
