import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BestillingsService, BestillingsData } from '../../../services/bestilling-service';
import { DatePipe } from '@angular/common';
import { OpsummeringService } from '../../../services/opsummering-service';

@Component({
  selector: 'app-ordrebekraeftelse',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './ordrebekraeftelse.html',
  styleUrl: './ordrebekraeftelse.css',
})
export class Ordrebekraeftelse implements OnInit {
  // Rute til localhost:4200/ordrebekraeftelse/bestillingsId
  private rute = inject(ActivatedRoute);
  bestillingsId = Number(this.rute.snapshot.paramMap.get('id'));

  private opsummeringService = inject(OpsummeringService);
  opsummering = this.opsummeringService.readonlyOpsummering;
  loading = this.opsummeringService.readonlyLoading;
  error = this.opsummeringService.readonlyError;

  bestilling: BestillingsData | null;

  // Henter oplysninger om den valgte opførsel
  ngOnInit() {
    if (this.bestilling && this.bestilling.bestillingsId === this.bestillingsId)
    {
      this.opsummeringService.loadOpsummering(this.bestilling.opfoerelseId);
    } else {
      this.bestilling = null;
    }
  }

  constructor(private bookingService: BestillingsService) {
    this.bestilling = this.bookingService.hentBestilling();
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
  downloadConfirmation() {
    if (!this.bestilling) return;

    const booking = this.bestilling;
    const printWindow = window.open('', '_blank');

    if (!printWindow) {
      alert('Tillad pop op-vinduer for at gemme bekræftelsen.');
      return;
    }

    const seats = booking.valgtePladser
      .map(
        (seat) => `
      <tr>
        <td>${seat.raekke}</td>
        <td>${seat.pladsNummer}</td>
        <td>${seat.kategori}</td>
      </tr>
    `,
      )
      .join('');

    const customerName = this.escapeHtml(booking.kundeNavn || '');
    const customerEmail = this.escapeHtml(booking.kundeEmail || '');
    const customerPhone = this.escapeHtml(booking.kundeTelefon || '');
    const bookingNumber = this.escapeHtml(booking.bestillingsNummer || '');

    // html til download af ordrebekræftelses dokumentet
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
          <strong>Bookingnummer: ${bookingNumber}</strong>
        </div>

        <section class="info">
          <h2>Kundeinformation</h2>
          <p><strong>Navn:</strong> ${customerName}</p>
          <p><strong>E-mail:</strong> ${customerEmail}</p>
          <p><strong>Telefon:</strong> ${customerPhone}</p>
        </section>

        <section>
          <h2>Billetinformation</h2>
          <p><strong>Voksenbilletter:</strong> ${booking.voksenBilletter}</p>
          <p><strong>Børnebilletter:</strong> ${booking.boerneBilletter}</p>
          <p><strong>Antal billetter:</strong> ${booking.voksenBilletter + booking.boerneBilletter}</p>

          <h3>Valgte pladser</h3>

          <table>
            <thead>
              <tr>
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

        <div class="total">
          Samlet pris: ${booking.samletPris} kr.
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
