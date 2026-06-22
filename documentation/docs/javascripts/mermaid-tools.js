document.addEventListener("DOMContentLoaded", function() {
    console.log("[Mermaid Tools] Script iniciado");
    
    // Adiciona estilos globais para os botões garantindo que ficarão bonitos e visíveis
    const style = document.createElement('style');
    style.innerHTML = `
        .mermaid-actions {
            display: flex;
            justify-content: flex-end;
            gap: 10px;
            margin-bottom: 10px;
            padding-right: 10px;
        }
        .mermaid-actions button {
            background-color: var(--md-primary-fg-color, #2094f3);
            color: var(--md-primary-bg-color, #ffffff);
            border: none;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 13px;
            font-weight: bold;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
            transition: background-color 0.2s, opacity 0.2s;
            display: inline-flex;
            align-items: center;
        }
        .mermaid-actions button:hover {
            opacity: 0.8;
        }
    `;
    document.head.appendChild(style);

    setInterval(function() {
        // Procura os possíveis containers do diagrama (diferentes versões do MkDocs usam classes diferentes)
        const candidates = document.querySelectorAll('.mermaid, .language-mermaid, div[class*="mermaid"]');
        
        candidates.forEach(function(el) {
            // Ignora se os botões já foram adicionados
            if (el.getAttribute('data-tools-added')) return;
            
            // Tenta localizar o SVG em todas as possíveis camadas (DOM normal, Shadow DOM, iFrame)
            let svg = null;
            if (el.tagName.toLowerCase() === 'svg') {
                svg = el;
            } else {
                svg = el.querySelector('svg');
                if (!svg && el.shadowRoot) {
                    svg = el.shadowRoot.querySelector('svg');
                }
                if (!svg) {
                    const iframe = el.querySelector('iframe');
                    if (iframe && iframe.contentDocument) {
                        svg = iframe.contentDocument.querySelector('svg');
                    }
                }
            }
            
            // Se o SVG finalmente foi renderizado e encontrado
            if (svg) {
                console.log("[Mermaid Tools] SVG encontrado e botões inseridos!");
                el.setAttribute('data-tools-added', 'true');
                
                const container = document.createElement('div');
                container.className = 'mermaid-actions';

                // Botão Ampliar (Modal/Zoom)
                const btnZoom = document.createElement('button');
                btnZoom.innerText = '🔍 Ampliar na Tela';
                btnZoom.onclick = function() {
                    const modal = document.createElement('div');
                    modal.style.position = 'fixed';
                    modal.style.top = '0';
                    modal.style.left = '0';
                    modal.style.width = '100vw';
                    modal.style.height = '100vh';
                    modal.style.backgroundColor = 'rgba(0,0,0,0.9)';
                    modal.style.zIndex = '999999';
                    modal.style.display = 'flex';
                    modal.style.alignItems = 'center';
                    modal.style.justifyContent = 'center';
                    modal.style.cursor = 'zoom-out';
                    
                    const clone = svg.cloneNode(true);
                    clone.style.width = '90%';
                    clone.style.height = '90%';
                    clone.style.backgroundColor = '#ffffff';
                    clone.style.borderRadius = '8px';
                    clone.style.padding = '20px';
                    clone.style.overflow = 'auto'; // Permitir pan se for muito grande
                    
                    // Instrução visual
                    const closeText = document.createElement('div');
                    closeText.innerText = 'Clique em qualquer lugar para fechar';
                    closeText.style.position = 'absolute';
                    closeText.style.top = '20px';
                    closeText.style.color = 'white';
                    closeText.style.fontSize = '16px';
                    closeText.style.fontFamily = 'sans-serif';
                    
                    modal.appendChild(closeText);
                    modal.appendChild(clone);
                    modal.onclick = function() { document.body.removeChild(modal); };
                    document.body.appendChild(modal);
                };

                // Botão Baixar Imagem
                const btnDownload = document.createElement('button');
                btnDownload.innerText = '⬇️ Baixar Imagem (SVG)';
                btnDownload.onclick = function() {
                    const serializer = new XMLSerializer();
                    let source = serializer.serializeToString(svg);
                    
                    // Garante que os namespaces XML do SVG estão presentes para o arquivo ser válido
                    if(!source.match(/^<svg[^>]+xmlns="http\:\/\/www\.w3\.org\/2000\/svg"/)){
                        source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
                    }
                    if(!source.match(/^<svg[^>]+"http\:\/\/www\.w3\.org\/1999\/xlink"/)){
                        source = source.replace(/^<svg/, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
                    }
                    
                    source = '<?xml version="1.0" standalone="no"?>\r\n' + source;
                    const url = "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(source);
                    
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "diagrama-safework.svg";
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                };

                container.appendChild(btnZoom);
                container.appendChild(btnDownload);
                
                // Insere os botões logo acima do diagrama
                el.parentNode.insertBefore(container, el);
            }
        });
    }, 1000);
});
