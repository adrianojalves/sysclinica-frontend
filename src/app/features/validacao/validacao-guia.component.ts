import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import {
  ValidacaoGuiaService,
  AtendimentoValidationResponse
} from './validacao-guia.service';

@Component({
  selector: 'app-validacao-guia',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ButtonModule,
    InputTextModule,
    TableModule,
    TooltipModule
  ],
  templateUrl: './validacao-guia.component.html'
})
export class ValidacaoGuiaComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly validacaoService = inject(ValidacaoGuiaService);

  readonly searchCode = signal<string>('');
  readonly loading = signal<boolean>(false);
  readonly result = signal<AtendimentoValidationResponse | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly hasSearched = signal<boolean>(false);

  ngOnInit(): void {
    const param =
      this.route.snapshot.queryParamMap.get('token') ||
      this.route.snapshot.queryParamMap.get('codigo') ||
      this.route.snapshot.queryParamMap.get('code') ||
      this.route.snapshot.queryParamMap.get('identifier');

    if (param) {
      this.searchCode.set(param);
      this.executeValidation(param);
    }
  }

  onSearch(): void {
    const code = this.searchCode().trim();
    if (code) {
      this.executeValidation(code);
    }
  }

  executeValidation(identifier: string): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.hasSearched.set(true);

    this.validacaoService.validate(identifier).subscribe({
      next: (data) => {
        this.result.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.result.set(null);
        this.loading.set(false);
        if (err.status === 404) {
          this.errorMessage.set(
            'Guia ou atendimento não localizado. O código informado não existe em nossa base de dados oficial.'
          );
        } else {
          this.errorMessage.set(
            err.error?.message ||
              'Não foi possível concluir a validação no momento. Tente novamente mais tarde.'
          );
        }
      }
    });
  }

  clearSearch(): void {
    this.searchCode.set('');
    this.result.set(null);
    this.errorMessage.set(null);
    this.hasSearched.set(false);
  }
}
