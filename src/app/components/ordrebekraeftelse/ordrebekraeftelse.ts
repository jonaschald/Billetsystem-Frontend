import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BookingService, BookingData } from '../../services/booking';

// Definerer komponenten til bekræftelse af bestillingen
@Component({
  selector: 'app-ordrebekraeftelse',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './ordrebekraeftelse.html',
  styleUrl: './ordrebekraeftelse.css',
})
export class Ordrebekraeftelse {
  // Gemmer oplysninger om den aktuelle bestilling
  booking: BookingData | null;

  // Henter bestillingsservice og den aktuelle bestilling
  constructor(private bookingService: BookingService) {
    this.booking = this.bookingService.getBooking();
  }

  // Beskytter tekst mod HTML-kode
  private escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (char) => {
      // Erstatter specialtegn med sikre HTML-entiteter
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
  downloadConfirmation() {
    // Kontrollerer, om der findes en bestilling
    if (!this.booking) return;

    // Henter oplysninger om den aktuelle bestilling
    const booking = this.booking;

    // Åbner et nyt vindue til udskrivning af bekræftelsen
    const printWindow = window.open('', '_blank');

    // Kontrollerer, om browseren tillader åbning af et nyt vindue
    if (!printWindow) {
      alert('Tillad pop op-vinduer for at gemme bekræftelsen.');
      return;
    }

    // Opretter en oversigt over de valgte pladser
    const seats = booking.selectedSeats
      .map((seat) => {
        // Finder det område, hvor den valgte plads er placeret
        const area = seat.area === 'balkon' ? 'Balkon' : 'Store Sal';

        // Opretter en tabelrække med oplysninger om pladsen
        return `
          <tr>
            <td>${area}</td>
            <td>${seat.row}</td>
            <td>${seat.number}</td>
            <td>${seat.category}</td>
          </tr>
        `;
      })
      .join('');

    // Beskytter kundens oplysninger mod HTML-kode
    const customerName = this.escapeHtml(booking.customerName || '');
    const customerEmail = this.escapeHtml(booking.customerEmail || '');
    const customerPhone = this.escapeHtml(booking.customerPhone || '');
    const bookingNumber = this.escapeHtml(booking.bookingNumber || '');

    // Indsætter HTML-indholdet til bestillingsbekræftelsen i det nye vindue
    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="da">
      <head>
        <meta charset="UTF-8">
        <title>Ordrebekræftelse - ${bookingNumber}</title>

        <!-- Styling af den udskriftsvenlige bekræftelse -->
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

          /* Tilpasser sidens marginer til udskrivning */
          @media print {
            body {
              margin: 20px;
            }
          }
        </style>
      </head>

      <body>
        <!-- Sidehoved med teatrets navn og bekræftelsens titel -->
        <header class="header">
          <h1>Det Kongelige Lille Teater</h1>
          <p>Ordrebekræftelse</p>
        </header>

        <!-- Viser bestillingens bookingnummer -->
        <div class="booking-number">
          <strong>Bookingnummer: ${bookingNumber}</strong>
        </div>

        <!-- Viser kundens kontaktoplysninger -->
        <section class="info">
          <h2>Kundeinformation</h2>
          <p><strong>Navn:</strong> ${customerName}</p>
          <p><strong>E-mail:</strong> ${customerEmail}</p>
          <p><strong>Telefon:</strong> ${customerPhone}</p>
        </section>

        <!-- Viser oplysninger om billetter og valgte pladser -->
        <section>
          <h2>Billetinformation</h2>
          <p><strong>Voksenbilletter:</strong> ${booking.adultTickets}</p>
          <p><strong>Børnebilletter:</strong> ${booking.childTickets}</p>
          <p><strong>Antal billetter:</strong> ${booking.adultTickets + booking.childTickets}</p>

          <!-- Tabel med de valgte pladser -->
          <h3>Valgte pladser</h3>

          <table>
            <thead>
              <tr>
                <th>Område</th>
                <th>Række</th>
                <th>Plads</th>
                <th>Kategori</th>
              </tr>
            </thead>
            <tbody>
              ${seats}
            </tbody>
          </table>
        </section>

        <!-- Viser den samlede pris -->
        <div class="total">
          Samlet pris: ${booking.totalPrice} kr.
        </div>

        <!-- Sidefod med en tak for bestillingen -->
        <footer class="footer">
          Tak for din bestilling!<br>
          Det Kongelige Lille Teater
        </footer>

        <script>
          // Starter automatisk udskrivningen, når siden er indlæst
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `);

    // Afslutter skrivningen af HTML-indholdet i det nye vindue
    printWindow.document.close();
  }
}
