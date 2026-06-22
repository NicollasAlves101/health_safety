document.addEventListener("DOMContentLoaded", function() {
    // Check periodically because mermaid rendering is asynchronous and might use Shadow DOM
    setInterval(function() {
        const mermaidElements = document.querySelectorAll('.mermaid');
        
        mermaidElements.forEach(function(el) {
            // Se já processou, ignora
            if (el.getAttribute('data-processed')) return;
            
            // Busca o SVG tanto no DOM normal quanto no Shadow DOM
            let svg = el.querySelector('svg');
            if (!svg && el.shadowRoot) {
                svg = el.shadowRoot.querySelector('svg');
            }
            
            // Só adiciona os botões quando o SVG de fato existir
            if (svg) {
                el.setAttribute('data-processed', 'true');
                
                const btnContainer = document.createElement('div');
                btnContainer.style.marginBottom = '15px';
                btnContainer.style.display = 'flex';
                btnContainer.style.justifyContent = 'flex-end';
                btnContainer.style.gap = '10px';

                // Botão Ampliar
                const fsBtn = document.createElement('button');
                fsBtn.className = 'md-button md-button--primary';
                fsBtn.innerHTML = '🔍 Ampliar Diagrama';
                fsBtn.style.cursor = 'pointer';
                fsBtn.onclick = function() {
                    const modal = document.createElement('div');
                    modal.style.position = 'fixed';
                    modal.style.top = '0'; 
                    modal.style.left = '0'; 
                    modal.style.width = '100vw'; 
                    modal.style.height = '100vh';
                    modal.style.backgroundColor = 'rgba(0,0,0,0.85)';
                    modal.style.zIndex = '99999';
                    modal.style.display = 'flex'; 
                    modal.style.alignItems = 'center'; 
                    modal.style.justifyContent = 'center';
                    modal.style.cursor = 'zoom-out';
                    
                    const clone = svg.cloneNode(true);
                    clone.style.width = '90%';
                    clone.style.height = '90%';
                    clone.style.maxWidth = 'none';
                    clone.style.backgroundColor = '#fff';
                    clone.style.padding = '20px';
                    clone.style.borderRadius = '8px';
                    clone.style.cursor = 'default';
                    clone.style.overflow = 'auto';
                    
                    modal.appendChild(clone);
                    modal.onclick = function(e) { 
                        if(e.target === modal) {
                            document.body.removeChild(modal); 
                        }
                    };
                    
                    const closeBtn = document.createElement('div');
                    closeBtn.innerHTML = '✕ Fechar';
                    closeBtn.style.position = 'absolute';
                    closeBtn.style.top = '20px';
                    closeBtn.style.right = '30px';
                    closeBtn.style.color = 'white';
                    closeBtn.style.fontSize = '20px';
                    closeBtn.style.fontWeight = 'bold';
                    closeBtn.style.cursor = 'pointer';
                    closeBtn.onclick = function() { document.body.removeChild(modal); };
                    modal.appendChild(closeBtn);

                    document.body.appendChild(modal);
                };

                // Botão Download
                const dlBtn = document.createElement('button');
                dlBtn.className = 'md-button';
                dlBtn.innerHTML = '⬇️ Baixar SVG';
                dlBtn.style.cursor = 'pointer';
                dlBtn.onclick = function() {
                    const serializer = new XMLSerializer();
                    let source = serializer.serializeToString(svg);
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

                btnContainer.appendChild(fsBtn);
                btnContainer.appendChild(dlBtn);
                
                // Insere os botões ANTES do contêiner do diagrama
                el.parentNode.insertBefore(btnContainer, el);
            }
        });
    }, 1000); // Verifica a cada segundo
});
