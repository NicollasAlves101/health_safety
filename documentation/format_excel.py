import openpyxl
from openpyxl.styles import PatternFill, Font

def process_excel(file_path):
    print(f"Processando {file_path}...")
    try:
        wb = openpyxl.load_workbook(file_path)
        
        fill_pk = PatternFill(start_color="D9EAD3", end_color="D9EAD3", fill_type="solid") # light green
        fill_fk = PatternFill(start_color="FCE5CD", end_color="FCE5CD", fill_type="solid") # light orange

        for sheet_name in wb.sheetnames:
            ws = wb[sheet_name]
            print(f"  - Analisando aba: {sheet_name}")

            # Evita inserir a legenda múltiplas vezes se o script rodar de novo
            if ws.cell(row=1, column=1).value != "LEGENDA DE CHAVES:":
                ws.insert_rows(1, 4)
                ws.cell(row=1, column=1, value="LEGENDA DE CHAVES:").font = Font(bold=True, size=12)
                
                c_pk = ws.cell(row=2, column=1, value="Chave Primária (PK) - Identificador Único")
                c_pk.fill = fill_pk
                c_pk.font = Font(bold=True)
                
                c_fk = ws.cell(row=3, column=1, value="Chave Estrangeira (FK) - Relacionamento com outra tabela")
                c_fk.fill = fill_fk
                c_fk.font = Font(bold=True)

            # A partir da linha 5
            for row in ws.iter_rows(min_row=5):
                if row[0].value and isinstance(row[0].value, str):
                    val = row[0].value.strip().lower()
                    
                    is_pk = (val == 'id') or ('(pk)' in val)
                    is_fk = (val.endswith('id') and val != 'id') or ('(fk)' in val)

                    if is_pk:
                        for cell in row:
                            if cell.value is not None:
                                cell.fill = fill_pk
                    elif is_fk:
                        for cell in row:
                            if cell.value is not None:
                                cell.fill = fill_fk

        wb.save(file_path)
        print(f"Sucesso! {file_path} atualizado.")
    except Exception as e:
        print(f"Erro ao processar {file_path}: {e}")

if __name__ == "__main__":
    process_excel('docs/dicionario_dados.xlsx')
    process_excel('dicionario_dados.xlsx')
