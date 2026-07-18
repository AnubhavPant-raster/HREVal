import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CKEditorModule } from '@ckeditor/ckeditor5-angular';
import * as ClassicEditor from '@ckeditor/ckeditor5-build-classic';

@Component({
  selector: 'app-email-template',
  standalone: true,
  imports: [CommonModule, FormsModule, CKEditorModule],
  templateUrl: './email-template.html',
  styleUrl: './email-template.css',
})
export class EmailTemplate {
  constructor(private http: HttpClient) {
    console.log('editor=>', this.Editor);
  }

  public Editor: any = (ClassicEditor as any).default;

  private editorInstance: any;

  showSaveModal = false;

  templateCodes: string[] = [];
  templateTypes: string[] = [];

  placeholders: string[] = [
    '[[employeeName]]',
    '[[employeeCode]]',
    '[[supervisorName]]',
    '[[assessmentCycle]]',
    '[[year]]',
    '[[cycle]]',
    '[[magicLink]]',
  ];

  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  public config = {
    toolbar: [
      'heading',
      '|',
      'fontSize',
      'fontFamily',
      '|',
      'bold',
      'italic',
      'underline',
      '|',
      'link',
      'bulletedList',
      'numberedList',
      '|',
      'undo',
      'redo',
    ],

    fontSize: {
      options: [8, 10, 12, 14, 'default', 18, 24, 30, 36, 48],
    },
  };

  form = {
    templateCode: '',
    templateName: '',
    templateType: '',
    subject: '',
    body: '',
    description: '',
  };

  ngOnInit() {
    console.log(this.placeholders);
    console.log('Editor Config:', this.Editor.defaultConfig);

    this.loadTemplateCodes();
    this.loadTemplateTypes();
  }

  canSaveTemplate(): boolean {
    return !!(
      this.form.templateCode?.trim() &&
      this.form.templateName?.trim() &&
      this.form.templateType?.trim() &&
      this.form.subject?.trim() &&
      this.form.body?.trim() &&
      this.form.description?.trim()
    );
  }

  loadTemplateCodes() {
    this.http
      .get<string[]>('http://localhost:8090/api/v1/templates/codes')
      .subscribe((res) => {
        this.templateCodes = res;
      });
  }

  loadTemplateTypes() {
    this.http
      .get<string[]>('http://localhost:8090/api/v1/templates/types')
      .subscribe((res) => {
        this.templateTypes = res;
      });
  }

  onEditorReady(editor: any) {
    this.editorInstance = editor;

    editor.keystrokes.set('TAB', (data: any, cancel: any) => {
      editor.model.change((writer: any) => {
        editor.model.insertContent(
          writer.createText('    '),
          editor.model.document.selection,
        );
      });

      cancel();
    });
  }

  insertPlaceholder(value: string) {
    if (!this.editorInstance) {
      this.form.body += value;
      return;
    }

    this.editorInstance.model.change((writer: any) => {
      this.editorInstance.model.insertContent(
        writer.createText(value),
        this.editorInstance.model.document.selection,
      );
    });
  }

  saveTemplate() {

    if(!this.canSaveTemplate()){
      this.showMessage('Please fill all fields before submitting','error');
    }

    this.http
      .post('http://localhost:8090/api/v1/templates', this.form)
      .subscribe({
        next: () => {
          this.showMessage('Template Saved Successfully','success');

          this.form = {
            templateCode: '',
            templateName: '',
            templateType: '',
            subject: '',
            body: '',
            description: '',
          };
        },
        error: (err) => {
          console.error(err);
        },
      });
  }

  openSaveModal() {
    if (!this.canSaveTemplate()) {
      this.showMessage('Please fill all fields', 'error');
      return;
    }

    this.showSaveModal = true;
  }

  closeSaveModal() {
    this.showSaveModal = false;
  }

  confirmSaveTemplate() {
    this.showSaveModal = false;

    this.http
      .post('http://localhost:8090/api/v1/templates', this.form)
      .subscribe({
        next: () => {
          this.showMessage('Template Saved Successfully', 'success');

          this.form = {
            templateCode: '',
            templateName: '',
            templateType: '',
            subject: '',
            body: '',
            description: '',
          };
        },
        error: (err) => {
          console.error(err);
          this.showMessage(
            err.error?.message || 'Failed to save template',
            'error',
          );
        },
      });
  }

  showMessage(msg: string, type: 'success' | 'error') {
    this.message = msg;
    this.messageType = type;

    setTimeout(() => {
      this.message = '';
      this.messageType = '';
    }, 3000);
  }
}
