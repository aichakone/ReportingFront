import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { ReportingService, Participant } from './services/reporting.service';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-reporting',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './reporting.component.html',
  styleUrls: ['./reporting.component.scss']
})
export class ReportingComponent implements OnInit {

  participants: Participant[] = [];
  filteredParticipants: Participant[] = [];
  entites: string[] = [];
  activites: string[] = [];
  selectedEntite: string = '';
  selectedActivite: string = '';
  searchText: string = '';
  loading: boolean = false;
  errorMessage: string = '';

  constructor(private reportingService: ReportingService) {}

  ngOnInit(): void {
    this.loading = true;
    this.reportingService.getAllParticipants().subscribe({
      next: (data: Participant[]) => {
        this.participants = data;
        this.filteredParticipants = [...data];
        this.entites = Array.from(new Set(data.map(p => p.entiteNom).filter(n => n)));
        this.activites = Array.from(new Set(data.map(p => p.activiteNom).filter(n => n)));
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = err?.message || 'Erreur lors du chargement des participants';
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    this.filteredParticipants = this.participants.filter(p => {
      const matchesEntite = !this.selectedEntite || p.entiteNom === this.selectedEntite;
      const matchesActivite = !this.selectedActivite || p.activiteNom === this.selectedActivite;
      const matchesSearch = !this.searchText || 
        p.nom.toLowerCase().includes(this.searchText.toLowerCase()) ||
        p.prenom.toLowerCase().includes(this.searchText.toLowerCase()) ||
        p.email.toLowerCase().includes(this.searchText.toLowerCase());
      return matchesEntite && matchesActivite && matchesSearch;
    });
  }

  resetFilters(): void {
    this.selectedEntite = '';
    this.selectedActivite = '';
    this.searchText = '';
    this.applyFilters();
  }

  downloadExcel(): void {
    const dataForExcel = this.filteredParticipants.map(p => ({
      Nom: p.nom,
      Prénom: p.prenom,
      Email: p.email,
      Téléphone: p.phone,
      Genre: p.genre,
      Age: p.age,
      Entité: p.entiteNom,
      Activité: p.activiteNom,
      'Date début': p.dateDebut ? new Date(p.dateDebut).toLocaleDateString('fr-FR') : '',
      'Date fin': p.dateFin ? new Date(p.dateFin).toLocaleDateString('fr-FR') : ''
    }));

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(dataForExcel);
    const workbook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Reporting');
    XLSX.writeFile(workbook, 'reporting.xlsx');
  }
}
