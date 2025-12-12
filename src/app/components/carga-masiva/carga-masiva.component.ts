import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import {
  ModalController,
  ToastController,
  LoadingController,
} from '@ionic/angular';
import { ExcelService } from 'src/app/services/excel.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';

interface TabConfig {
  title: string;
  sheetReference: string; // Name or index of the sheet
}

interface TabData {
  title: string;
  sheetName: string;
  headers: string[];
  data: any[];
  templateHeaders: string[];
  isValid: boolean;
}

@Component({
  selector: 'app-carga-masiva',
  templateUrl: './carga-masiva.component.html',
  styleUrls: ['./carga-masiva.component.scss'],
})
export class CargaMasivaComponent implements OnInit, OnChanges {
  @Input() tabConfigs: TabConfig[] = []; // Array of tab configurations
  @Input() templateData: { [tabTitle: string]: any[] } = {}; // Template data for each tab
  @Input() fileInstructions: string[] = [];
  @Input() excludeColumns: { [tabTitle: string]: string[] } = {}; // Columns to exclude per tab
  @Input() requiredColumns: { [tabTitle: string]: string[] } = {}; // Required columns per tab
  @Input() excludeTabs: string[] = []; // Tabs to exclude completely

  selectedFile: File | null = null;
  selectedFileName: string | null = null;
  tabsData: TabData[] = []; // Data for each tab
  activeTabIndex: number = 0;
  isValidFile: boolean = false;

  constructor(
    public modalCtrl: ModalController,
    public excelService: ExcelService,
    public usuariosService: UsuariosService,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {}

  ngOnInit() {
    console.log('ngOnInit - Initializing component with configs:', {
      tabConfigs: this.tabConfigs,
      templateData: this.templateData,
      excludeTabs: this.excludeTabs
    });
    this.initializeTabsData();
  }

  ngOnChanges(changes: SimpleChanges) {
    // Re-initialize when inputs change
    if (changes['tabConfigs'] || changes['templateData'] || changes['excludeTabs']) {
      console.log('ngOnChanges - Re-initializing due to input changes');
      this.initializeTabsData();
    }
  }

  initializeTabsData() {
    console.log('Initializing tabs data...');

    // Validate inputs
    if (!this.tabConfigs || this.tabConfigs.length === 0) {
      console.warn('No tab configurations provided');
      this.tabsData = [];
      return;
    }

    // Filter out excluded tabs
    const validTabConfigs = this.tabConfigs.filter(
      config => !this.excludeTabs.includes(config.sheetReference)
    );

    console.log('Valid tab configurations after filtering:', validTabConfigs);

    this.tabsData = validTabConfigs.map((config, index) => {
      const templateHeaders = this.extractTemplateHeaders(config.sheetReference);
      console.log(`Tab ${config.title} - Template headers:`, templateHeaders);

      return {
        title: config.title,
        sheetName: config.sheetReference,
        headers: [],
        data: [],
        templateHeaders: templateHeaders,
        isValid: false
      };
    });

    console.log('Final tabs data:', this.tabsData);

    // Set first tab as active if we have tabs
    if (this.tabsData.length > 0) {
      this.activeTabIndex = 0;
    }
  }

  extractTemplateHeaders(tabTitle: string): string[] {
    console.log(`Extracting template headers for tab: ${tabTitle}`);

    const templateForTab = this.templateData[tabTitle];
    if (!templateForTab || templateForTab.length === 0) {
      console.warn(`No template data found for tab: ${tabTitle}`);
      return [];
    }

    let headers = Object.keys(templateForTab[0]);
    console.log(`Raw headers for ${tabTitle}:`, headers);

    // Exclude columns if specified
    const excludedColumns = this.excludeColumns[tabTitle] || [];
    if (excludedColumns.length > 0) {
      console.log(`Excluding columns for ${tabTitle}:`, excludedColumns);
      headers = headers.filter(header => !excludedColumns.includes(header));
    }

    console.log(`Final headers for ${tabTitle}:`, headers);
    return headers;
  }

  downloadFile() {
    console.log('Starting download process...');

    if (!this.tabsData || this.tabsData.length === 0) {
      this.showToast('No hay configuración de pestañas disponible para descargar.', 'warning');
      return;
    }

    const workbook = XLSX.utils.book_new();

    // Add instructions sheet first if instructions are provided
    if (this.fileInstructions && this.fileInstructions.length > 0) {
      console.log('Adding instructions sheet...');

      const instructionsData = [
        ['INSTRUCCIONES PARA LLENAR EL ARCHIVO'],
        [''],
        ['Por favor, siga las siguientes instrucciones:'],
        [''],
        ...this.fileInstructions.map((instruction, index) => [`${index + 1}. ${instruction}`]),
        [''],
        ['PESTAÑAS INCLUIDAS:'],
        ...this.tabsData.map(tab => [`- ${tab.title} (Hoja: ${tab.sheetName})`]),
        [''],
        ['IMPORTANTE:'],
        ['- Complete únicamente las pestañas indicadas'],
        ['- No modifique los nombres de las columnas'],
        ['- Asegúrese de que todos los campos requeridos estén completos'],
        ['- Guarde el archivo en formato Excel (.xlsx)']
      ];

      const instructionsSheet = XLSX.utils.aoa_to_sheet(instructionsData);
      instructionsSheet['!cols'] = [{ width: 80 }];
      XLSX.utils.book_append_sheet(workbook, instructionsSheet, 'Instrucciones');
    }

    // Add data sheets for each tab
    this.tabsData.forEach(tabData => {
      console.log(`Processing tab for download: ${tabData.title}`);

      const templateForTab = this.templateData[tabData.sheetName] || [];
      if (templateForTab.length > 0) {
        // Filter template data to exclude specified columns
        const filteredTemplateData = templateForTab.map(row => {
          console.log('row', row);
          const filteredRow: any = {};
          tabData.templateHeaders.forEach(header => {
              console.log('header', header);
            filteredRow[header] = row[header];
          });
          return filteredRow;
        });

        console.log(`Adding sheet ${tabData.sheetName} with data:`, filteredTemplateData);

        const dataSheet = XLSX.utils.json_to_sheet(filteredTemplateData);
        XLSX.utils.book_append_sheet(workbook, dataSheet, tabData.sheetName);
      } else {
        console.warn(`No template data found for tab: ${tabData.sheetName}`);
      }
    });

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `Plantilla_datos_${timestamp}.xlsx`;

    console.log('Generating file:', filename);

    // Generate and download file
    XLSX.writeFile(workbook, filename);

    this.showToast('Plantilla descargada exitosamente', 'success');
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.selectedFileName = file.name;
      console.log('File selected:', this.selectedFileName);
      this.readExcel();
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    const dropZone = event.currentTarget as HTMLElement;
    dropZone.classList.add('drag-over');
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    const dropZone = event.currentTarget as HTMLElement;
    dropZone.classList.remove('drag-over');
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    const dropZone = event.currentTarget as HTMLElement;
    dropZone.classList.remove('drag-over');

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.selectedFile = files[0];
      this.selectedFileName = this.selectedFile.name;
      console.log('File dropped:', this.selectedFileName);
      this.readExcel();
    }
  }

  closeModal() {
    this.modalCtrl.dismiss();
  }

  setActiveTab($event: any) {
    let index = $event.detail.value;
    if (index >= 0 && index < this.tabsData.length) {
      this.activeTabIndex = index;
    }
  }

  validateHeaders(fileHeaders: string[], templateHeaders: string[]): { isValid: boolean; missingColumns: string[]; extraColumns: string[] } {
    const normalizedFileHeaders = fileHeaders.map(h => h.toString().trim().toLowerCase());
    const normalizedTemplateHeaders = templateHeaders.map(h => h.toString().trim().toLowerCase());

    const missingColumns = templateHeaders.filter(templateHeader =>
      !normalizedFileHeaders.includes(templateHeader.toString().trim().toLowerCase())
    );

    const extraColumns = fileHeaders.filter(fileHeader =>
      !normalizedTemplateHeaders.includes(fileHeader.toString().trim().toLowerCase())
    );

    const isValid = missingColumns.length === 0;

    return { isValid, missingColumns, extraColumns };
  }

  validateRequiredColumns(tabTitle: string, rowData: any): { isValid: boolean; missingRequired: string[] } {
    const requiredCols = this.requiredColumns[tabTitle] || [];
    const missingRequired: string[] = [];

    requiredCols.forEach(col => {
      const value = rowData[col];
      if (value === null || value === undefined || value === '') {
        missingRequired.push(col);
      }
    });

    return {
      isValid: missingRequired.length === 0,
      missingRequired
    };
  }

  readExcel() {
    if (!this.selectedFile) {
      console.error('No file selected');
      return;
    }

    if (!this.tabsData || this.tabsData.length === 0) {
      this.showToast('No hay configuración de pestañas disponible para procesar el archivo.', 'warning');
      return;
    }

    console.log('Starting Excel reading process...');

    const fileReader = new FileReader();
    fileReader.readAsBinaryString(this.selectedFile);

    fileReader.onload = (event: any) => {
      try {
        const binaryData = event.target.result;
        const workbook = XLSX.read(binaryData, { type: 'binary' });

        console.log('Workbook sheet names:', workbook.SheetNames);

        // Reset all tab data
        this.tabsData.forEach(tab => {
          tab.data = [];
          tab.headers = [];
          tab.isValid = false;
        });

        let hasValidData = false;
        const errors: string[] = [];
        const warnings: string[] = [];

        // Process each configured tab
        this.tabsData.forEach((tabData, index) => {
          console.log(`Processing tab ${index + 1}/${this.tabsData.length}: ${tabData.title}`);

          try {
            // Try to find the sheet by name first, then by index if it's a number
            let worksheet: XLSX.WorkSheet | null = null;

            if (workbook.Sheets[tabData.sheetName]) {
              worksheet = workbook.Sheets[tabData.sheetName];
              console.log(`Found sheet by name: ${tabData.sheetName}`);
            } else if (!isNaN(Number(tabData.sheetName))) {
              // If sheetReference is a number, use it as index
              const sheetIndex = parseInt(tabData.sheetName);
              const sheetName = workbook.SheetNames[sheetIndex];
              if (sheetName) {
                worksheet = workbook.Sheets[sheetName];
                console.log(`Found sheet by index ${sheetIndex}: ${sheetName}`);
              }
            }

            if (!worksheet) {
              errors.push(`Pestaña "${tabData.title}" (${tabData.sheetName}) no encontrada en el archivo`);
              console.error(`Sheet not found: ${tabData.sheetName}`);
              return;
            }

            // Convert to JSON with header option
            const jsonData = XLSX.utils.sheet_to_json(worksheet, {
              header: 1,
              defval: '',
            });

            console.log(`Sheet ${tabData.sheetName} has ${jsonData.length} rows`);

            if (jsonData.length > 0) {
              // First row contains headers
              const fileHeaders = (jsonData[0] as string[]).filter(header =>
                header !== null && header !== undefined && header.toString().trim() !== ''
              );

              tabData.headers = fileHeaders;
              console.log(`Headers found in ${tabData.title}:`, fileHeaders);

              // Validate headers against template
              const validation = this.validateHeaders(fileHeaders, tabData.templateHeaders);

              if (!validation.isValid) {
                let errorMessage = `Pestaña "${tabData.title}":\n`;
                if (validation.missingColumns.length > 0) {
                  errorMessage += `Columnas faltantes: ${validation.missingColumns.join(', ')}`;
                }
                errors.push(errorMessage);
                console.error(`Header validation failed for ${tabData.title}:`, validation);
                return;
              }

              if (validation.extraColumns.length > 0) {
                warnings.push(`Pestaña "${tabData.title}" tiene columnas adicionales que serán ignoradas: ${validation.extraColumns.join(', ')}`);
              }

              tabData.isValid = true;

              // Process data rows
              let validRowCount = 0;
              for (let i = 1; i < jsonData.length; i++) {
                const row = jsonData[i] as any[];
                const rowObject: any = {};

                tabData.templateHeaders.forEach(templateHeader => {
                  const fileHeaderIndex = tabData.headers.findIndex(fileHeader =>
                    fileHeader.toString().trim().toLowerCase() === templateHeader.toString().trim().toLowerCase()
                  );

                  if (fileHeaderIndex !== -1) {
                    let cellValue = row[fileHeaderIndex];

                    // Handle different data types
                    if (cellValue === null || cellValue === undefined) {
                      cellValue = '';
                    } else if (typeof cellValue === 'number' && isNaN(cellValue)) {
                      cellValue = '';
                    } else {
                      cellValue = cellValue.toString().trim();
                    }

                    rowObject[templateHeader] = cellValue;
                  } else {
                    rowObject[templateHeader] = '';
                  }
                });

                // Check if row has any data
                const hasData = Object.values(rowObject).some(
                  (value) => value !== '' && value !== null && value !== undefined
                );

                if (hasData) {
                  // Validate required columns if specified
                  if (this.requiredColumns[tabData.title]) {
                    const requiredValidation = this.validateRequiredColumns(tabData.title, rowObject);
                    if (!requiredValidation.isValid) {
                      warnings.push(`Fila ${i + 1} en "${tabData.title}" tiene campos requeridos vacíos: ${requiredValidation.missingRequired.join(', ')}`);
                    }
                  }

                  tabData.data.push(rowObject);
                  validRowCount++;
                }
              }

              console.log(`Tab ${tabData.title} processed: ${validRowCount} valid rows`);

              if (tabData.data.length > 0) {
                hasValidData = true;
              }
            } else {
              warnings.push(`La pestaña "${tabData.title}" está vacía`);
            }
          } catch (error) {
            console.error(`Error processing tab ${tabData.title}:`, error);
            errors.push(`Error procesando pestaña "${tabData.title}": ${error}`);
          }
        });

        // Show warnings if any
        if (warnings.length > 0) {
          console.warn('Processing warnings:', warnings);
        }

        if (errors.length > 0) {
          console.error('Processing errors:', errors);
          this.showAlert('Errores en el archivo', errors.join('\n\n'), 'error');
          this.resetFileSelection();
          return;
        }

        if (!hasValidData) {
          this.showToast('El archivo no contiene datos válidos en ninguna pestaña.', 'warning');
          this.resetFileSelection();
          return;
        }

        this.isValidFile = true;
        const totalRecords = this.tabsData.reduce((sum, tab) => sum + tab.data.length, 0);
        const validTabs = this.tabsData.filter(t => t.data.length > 0).length;

        let successMessage = `Archivo cargado exitosamente. ${totalRecords} registros encontrados en ${validTabs} pestañas.`;

        if (warnings.length > 0) {
          successMessage += `\n\nAdvertencias: ${warnings.length}`;
        }

        this.showToast(successMessage, 'success');

        console.log('Excel processing completed successfully');
        console.log('Final tabs data:', this.tabsData);

      } catch (error) {
        console.error('Error reading Excel file:', error);
        this.showToast(
          'Error al leer el archivo. Verifique que sea un archivo Excel válido.',
          'danger'
        );
        this.resetFileSelection();
      }
    };

    fileReader.onerror = () => {
      console.error('FileReader error');
      this.showToast('Error al leer el archivo.', 'danger');
      this.resetFileSelection();
    };
  }

  resetFileSelection() {
    this.selectedFile = null;
    this.selectedFileName = null;
    this.tabsData.forEach(tab => {
      tab.data = [];
      tab.headers = [];
      tab.isValid = false;
    });
    this.isValidFile = false;
    console.log('File selection reset');
  }

  getValueByHeader(item: any, header: string): any {
    return item[header] || '';
  }

  getTotalRecords(): number {
    return this.tabsData.reduce((sum, tab) => sum + tab.data.length, 0);
  }

  getValidTabsCount(): number {
    return this.tabsData.filter(tab => tab.data.length > 0).length;
  }

  async cargarDatos() {
    if (!this.isValidFile) {
      this.showToast(
        'Por favor, cargue un archivo válido que coincida con la plantilla.',
        'warning'
      );
      return;
    }

    const totalRecords = this.getTotalRecords();
    if (totalRecords === 0) {
      this.showToast(
        'No hay datos para cargar. Seleccione un archivo válido.',
        'warning'
      );
      return;
    }

    console.log('Starting data loading process...');

    // Show data preview in confirmation dialog
    let previewText = `Se cargarán ${totalRecords} registros en ${this.getValidTabsCount()} pestañas:`;

    // Add preview for each tab with data
    this.tabsData.forEach(tab => {
      if (tab.data.length > 0) {
        previewText += `\n\n📊 ${tab.title}: ${tab.data.length} registros`;
        if (tab.data.length <= 3) {
          tab.data.slice(0, 3).forEach((row, index) => {
            const preview = Object.keys(row).slice(0, 2).map(key => `${key}: ${row[key]}`).join(', ');
            previewText += `\n  ${index + 1}. ${preview}${Object.keys(row).length > 2 ? '...' : ''}`;
          });
        } else {
          // Show first 2 rows for larger datasets
          tab.data.slice(0, 2).forEach((row, index) => {
            const preview = Object.keys(row).slice(0, 2).map(key => `${key}: ${row[key]}`).join(', ');
            previewText += `\n  ${index + 1}. ${preview}...`;
          });
          previewText += `\n  ... y ${tab.data.length - 2} registros más`;
        }
      }
    });

    // Show confirmation dialog
    const result = await Swal.fire({
      title: '¿Confirmar carga?',
      text: '¿Desea cargar los datos?',//previewText,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, cargar',
      cancelButtonText: 'Cancelar',
      backdrop: false,
      width: '600px',
      customClass: {
        popup: 'swal-wide'
      }
    });

    if (result.isConfirmed) {
      try {
        console.log('User confirmed data loading');

        // Prepare data organized by tabs
        const organizedData: { [tabTitle: string]: any[] } = {};
        this.tabsData.forEach(tab => {
          if (tab.data.length > 0) {
            organizedData[tab.sheetName] = tab.data;
          }
        });

        console.log('Organized data for return:', organizedData);

        // Close modal and return success with organized data
        this.modalCtrl.dismiss({
          success: true,
          data: organizedData,
          totalRecords: totalRecords,
          tabsProcessed: this.getValidTabsCount(),
          tabsData: this.tabsData.filter(tab => tab.data.length > 0)
        });
      } catch (error) {
        console.error('Error uploading data:', error);
        this.showToast(
          'Error al cargar los datos. Inténtelo nuevamente.',
          'danger'
        );
      }
    } else {
      console.log('User cancelled data loading');
    }
  }

  // Custom Toast Method
  async showToast(message: string, color: string = 'primary') {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      position: 'top',
      color: color,
      buttons: [
        {
          side: 'end',
          icon: 'close',
          handler: () => {
            console.log('Toast closed');
          },
        },
      ],
    });
    await toast.present();
  }

  // Custom Loading Method
  async showLoading(message: string = 'Cargando...') {
    const loading = await this.loadingController.create({
      message: message,
      spinner: 'circular',
      translucent: true,
      cssClass: 'custom-loading',
    });
    await loading.present();
    return loading;
  }

  // Custom Alert Method
  async showAlert(
    title: string,
    message: string,
    type: 'success' | 'error' | 'warning' | 'info' = 'info'
  ) {
    await Swal.fire({
      title: title,
      text: message,
      icon: type,
      confirmButtonText: 'Aceptar',
      heightAuto: false,
      backdrop: false,
    });
  }

  // Custom Confirmation Method
  async showConfirmation(title: string, message: string): Promise<boolean> {
    const result = await Swal.fire({
      title: title,
      text: message,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí',
      cancelButtonText: 'No',
      reverseButtons: true,
      heightAuto: false,
      backdrop: false,
    });
    return result.isConfirmed;
  }
}
