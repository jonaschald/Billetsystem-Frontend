import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import ForestillingService from '../../../services/forestilling-service';
import OpfoerelseService from '../../../services/opfoerelse-service';
import { Forestilling } from '../../../models/forestilling.model';
import { OpfoerelseOversigt } from '../../../models/opfoerelse-oversigt.model';
import { OpretOpfoerelse } from '../../../models/opret-opfoerelse.model';

@Component({
  selector: 'app-opret-opfoerelser',
  standalone: true,
  imports: [FormsModule, RouterLink],
  styleUrl: './opret-opfoerelser.css',
  templateUrl: './opret-opfoerelser.html',
})
export class OpretOpfoerelser implements OnInit {
  private opfoerelseService = inject(OpfoerelseService);
  private router = inject(Router);

  readonly forestillinger = signal<Forestilling[]>([]);
  readonly opfoerelser = signal<OpfoerelseOversigt[]>([]);

  valgtForestillingId: number | null = null;
  dato = '';
  tid = '';
  status = 0;
  opretter = signal(false);

  // Henter forestillinger og opførelser, når siden åbnes
  ngOnInit(): void {
    this.hentForestillinger();
    this.hentOpfoerelser();
  }

  // Henter alle forestillinger til dropdown-menuen
  hentForestillinger(): void {
    this.opfoerelseService.hentForestillinger().subscribe({
      next: (data) => {
        this.forestillinger.set(data);
      },
      error: () => {
        alert('Kunne ikke hente forestillinger');
      },
    });
  }

  // Henter alle opførelser til tabellen
  hentOpfoerelser(): void {
    this.opfoerelseService.hentOpfoerelser().subscribe({
      next: (data) => {
        this.opfoerelser.set(data);
      },
      error: () => {
        alert('Kunne ikke hente opførelser');
      },
    });
  }

  // Logger brugeren ud og navigerer til login-siden
  logUd(): void {
    this.router.navigate(['/login']);
  }

  // Opretter en ny opførelse i databasen
  opretOpfoerelse(): void {
    // Kontrollerer at alle obligatoriske felter er udfyldt
    if (this.valgtForestillingId === null || !this.dato || !this.tid) {
      alert('Udfyld venligst alle felter');
      return;
    }

    if (this.opretter()) {
      return;
    }

    // Samler oplysningerne fra formularen
    const nyOpfoerelse: OpretOpfoerelse = {
      forestillingId: this.valgtForestillingId,
      dato: this.dato,
      tid: this.tid,
      status: this.status,
    };

    this.opretter.set(true);

    // Sender oplysningerne til backenden
    this.opfoerelseService.opretOpfoerelse(nyOpfoerelse).subscribe({
      next: () => {
        this.opretter.set(false);

        // Nulstiller formularen
        this.valgtForestillingId = null;
        this.dato = '';
        this.tid = '';
        this.status = 0;

        // Henter den opdaterede liste med opførelser
        this.hentOpfoerelser();

        alert('Opførelsen er blevet oprettet');
      },

      error: (fejl) => {
        this.opretter.set(false);

        alert(typeof fejl.error === 'string' ? fejl.error : 'Opførelsen kunne ikke oprettes');
      },
    });
  }
}
