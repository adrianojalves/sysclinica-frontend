import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AtendimentoValidationItemResponse {
  procedureId: number | null;
  procedureName: string;
  doctorName: string | null;
}

export interface AtendimentoValidationResponse {
  valid: boolean;
  validationCode: string;
  codigoGuia: number | null;
  atendimentoId: number;
  pacienteNome: string;
  dataEmissao: string;
  dataConsultaExame: string | null;
  turno: 'MATUTINO' | 'VESPERTINO' | 'NOTURNO' | null;
  clinicaNome: string;
  clinicaCnpj: string | null;
  status: 'ABERTO' | 'ENCAMINHADO';
  statusDescricao: string;
  itens: AtendimentoValidationItemResponse[];
  mensagem: string;
}

@Injectable({
  providedIn: 'root'
})
export class ValidacaoGuiaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/public/atendimentos/validar`;

  validate(identifier: string): Observable<AtendimentoValidationResponse> {
    const encoded = encodeURIComponent(identifier.trim());
    return this.http.get<AtendimentoValidationResponse>(`${this.baseUrl}/${encoded}`);
  }
}
