import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BestillingService } from '../../../services/bestilling-service';
import { BestillingsData } from '../../../models/bestillings-data.model';
import { DatePipe } from '@angular/common';
import { OpsummeringService } from '../../../services/opsummering-service';

@Component({
  selector: 'app-ordrebekraeftelse',
  imports: [RouterLink, DatePipe],
  templateUrl: './ordrebekraeftelse.html',
  styleUrl: './ordrebekraeftelse.css',
})
export class Ordrebekraeftelse implements OnInit {
  // Henter bestillingens ID fra ruten
  private rute = inject(ActivatedRoute);
  bestillingsId = Number(this.rute.snapshot.paramMap.get('id'));

  private opsummeringService = inject(OpsummeringService);
  opsummering = this.opsummeringService.readonlyOpsummering;
  loading = this.opsummeringService.readonlyLoading;
  error = this.opsummeringService.readonlyError;

  bestilling: BestillingsData | null;

  // Henter oplysninger om den valgte opførsel
  ngOnInit() {
    if (this.bestilling && this.bestilling.bestillingsId === this.bestillingsId) {
      this.opsummeringService.hentOpsummering(this.bestilling.opfoerelseId);
    } else {
      this.bestilling = null;
    }
  }

  private bestillingService = inject(BestillingService);

  constructor() {
    this.bestilling = this.bestillingService.hentBestilling();
  }

  // Beskytter tekst mod HTML-kode
  private beskytHtml(vaerdi: string): string {
    return vaerdi.replace(/[&<>"']/g, (tegn) => {
      const htmlTegn: { [noegle: string]: string } = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      };

      return htmlTegn[tegn];
    });
  }

  // Opretter en PDF-venlig bekræftelse via browserens printfunktion
  downloadOrdrebekraeftelse() {
    if (!this.bestilling) return;

    const bestilling = this.bestilling;
    const udskriftsvindue = window.open('', '_blank');

    if (!udskriftsvindue) {
      alert('Tillad pop op-vinduer for at gemme bekræftelsen.');
      return;
    }

    const pladser = bestilling.valgtePladser
      .map(
        (plads) => `
      <tr>
        <td>${plads.raekke}</td>
        <td>${plads.pladsNummer}</td>
        <td>${plads.kategori}</td>
      </tr>
    `,
      )
      .join('');

    const kundeNavn = this.beskytHtml(bestilling.kundeNavn || '');
    const kundeEmail = this.beskytHtml(bestilling.kundeEmail || '');
    const kundeTelefon = this.beskytHtml(bestilling.kundeTelefon || '');
    const bestillingsNummer = this.beskytHtml(bestilling.bestillingsNummer || '');

    // HTML og CSS til den ordrebekræftelse, kunden kan downloade
    udskriftsvindue.document.write(`
      <!DOCTYPE html>
      <html lang="da">
      <head>
        <meta charset="UTF-8">
        <title>Ordrebekræftelse - ${bestillingsNummer}</title>

        <style>
          body {
            font-family: Arial, sans-serif;
            color: #35101b;
            margin: 40px;
            background: #fff;
          }

          .side-hoved {
            text-align: center;
            border-bottom: 3px solid #c69b50;
            padding-bottom: 20px;
          }

          .side-hoved h1 {
            color: #6b182d;
            margin-bottom: 5px;
          }

          .bestillingsnummer {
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

          .kunde-info p {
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

          .samlet-pris {
            margin-top: 30px;
            padding: 20px;
            background: #f5eee3;
            text-align: right;
            font-size: 22px;
            font-weight: bold;
          }

          .side-fod {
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
        <header class="side-hoved">
          <h1>Det Kongelige Lille Teater</h1>
          <p>Ordrebekræftelse</p>
        </header>

        <div class="bestillingsnummer">
          <strong>Bookingnummer: ${bestillingsNummer}</strong>
        </div>

        <section class="kunde-info">
          <h2>Kundeinformation</h2>
          <p><strong>Navn:</strong> ${kundeNavn}</p>
          <p><strong>E-mail:</strong> ${kundeEmail}</p>
          <p><strong>Telefon:</strong> ${kundeTelefon}</p>
        </section>

        <section>
          <h2>Billetinformation</h2>
          <p><strong>Voksenbilletter:</strong> ${bestilling.voksenBilletter}</p>
          <p><strong>Børnebilletter:</strong> ${bestilling.boerneBilletter}</p>
          <p><strong>Antal billetter:</strong> ${bestilling.voksenBilletter + bestilling.boerneBilletter}</p>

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
              ${pladser}
            </tbody>
          </table>
        </section>

        <div class="samlet-pris">
          Samlet pris: ${bestilling.samletPris} kr.
        </div>

        <footer class="side-fod">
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

    udskriftsvindue.document.close();
  }
}
