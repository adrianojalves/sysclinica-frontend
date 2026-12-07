import { Component, inject } from '@angular/core';
import { SHARED_UI_IMPORTS } from '../../shared/imports/shared-ui.imports';
import { AdminService } from '../../core/services/admin/admin.service';
import { FileDownloadService } from '../../core/services/common/file-download.service';
import { LoadingService } from '../../core/services/loading.service';
import { MessageService } from '../../core/services/message.service';

@Component({
  selector: 'app-backup',
  standalone: true,
  imports: [...SHARED_UI_IMPORTS],
  templateUrl: './backup.component.html'
})
export class BackupComponent {
  public readonly adminService = inject(AdminService);
  private readonly fileDownloadService = inject(FileDownloadService);
  private readonly loadingService = inject(LoadingService);
  private readonly messageService = inject(MessageService);

  public onDownloadBackup(): void {
    this.loadingService.show();
    this.adminService.downloadBackup().subscribe({
      next: (response) => {
        this.loadingService.hide();
        const blob = response.body;
        if (!blob || blob.size === 0) {
          this.messageService.show('error', 'Erro', 'O arquivo de backup retornado está vazio.');
          return;
        }

        const filename = this.extractFilename(response.headers.get('content-disposition'));
        this.fileDownloadService.downloadBlob(blob, filename);
        this.messageService.show('success', 'Backup Concluído', 'O download do backup (.zip) foi iniciado.');
      },
      error: (err: any) => {
        this.loadingService.hide();
        const msg = err.error?.message || 'Erro ao gerar o backup do banco de dados.';
        this.messageService.show('error', 'Erro ao Baixar Backup', msg);
      }
    });
  }

  private extractFilename(disposition: string | null): string {
    if (disposition) {
      const match = disposition.match(/filename=([^;]+)/i);
      if (match) {
        return match[1].trim().replace(/['"]/g, '');
      }
    }
    return `backup_clinica_${new Date().toISOString().split('T')[0]}.zip`;
  }
}
