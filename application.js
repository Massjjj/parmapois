state = {
  bools: new Map(),
  colors: new Map([
    ['fg',`#D1D0D0`],
    ['hl',`#CFB53B`],
    ['markerborder',`#ffffff`],
    ['acer','pink'],
    ['chiese','purple'],    
    ['teatri','grey'],
    ['edifici-patrimonio-comunale','blue'],
    ['ciclabili','yellow'],
    ['parchi','green'],
    ['zone30','grey'],
    // impianti
    ['aree-attrezzate-sport-libero',`#FFA500`],
    ['impianti-sportivi-aperto',`#FF8C00`],
    ['impianti-sportivi-coperto',`#FF7F50`],
    ['piscine',`#FFB347`],
    // scuole 
    ['convitto',`#960018`],
    ['cpia',`#E34234`],
    ['direzionedidattica',`#9B111E`],
    ['nido',`#DE3163`],
    ['pge',`#CB6D51`],
    ['serviziosperimentale',`#C80815`],
    ['infanzia',`#FF4040`],
    ['istcomprensivo',`#8B2500`],
    ['primaria',`#C0392B`],
    ['secondariaigrado',`#E52B50`],
    ['secondariaiigrado',`#DC143C`]
  ]),
  map: null  
}

function lighton(button) {
  button.style.color = state.colors.get(button.id);
  button.style.borderColor = state.colors.get(button.id);
}

function lightoff(button) {
  button.style.color = state.colors.get('fg');
  button.style.borderColor = state.colors.get('fg');
}

function updateButtonsAppearance() {
  for (const [key,value] of state.bools) {
    if (value) {lighton(document.getElementById(key));}
    else {lightoff(document.getElementById(key));}
  }
}

async function setupMap() {
  state.map = L.map('map',{   
    maxBounds: L.latLngBounds(L.latLng(-90,-180),L.latLng(90,180)),
    maxBoundsViscosity: 1.0,  
    maxZoom: 22,
    minZoom: 2
  }).setView([44.8015,10.3279],12);

  state.map.createPane('markers');
  state.map.getPane('markers').style.zIndex = 500;
  state.map.createPane('ciclabili');
  state.map.getPane('ciclabili').style.zIndex = 475;
  state.map.createPane('parchi');
  state.map.getPane('parchi').style.zIndex = 450;
  state.map.createPane('zone30');
  state.map.getPane('zone30').style.zIndex = 425;

  L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {attribution: '© OpenStreetMap contributors',
     noWrap: true,
     bounds: L.latLngBounds(L.latLng(-90,-180),L.latLng(90, 180)),
     maxNativeZoom: 19,
     maxZoom: 22,}
  ).addTo(state.map); 

  let response = await fetch('./qq.json');
  let data = await response.json(); 
  L.geoJson(data,{
    style: {fillOpacity: 0.2,
            opacity: 0.4,
            weight: 2}
  }).addTo(state.map); 
}

async function setupAcer() {
  let response = await fetch('./acer.geojson');
  let acerdata = await response.json();
  let acer = document.getElementById('acer');
  let layer = null; 
  state.bools.set('acer',false);
  acer.addEventListener('click',() => {
    if (state.bools.get('acer')) {
      layer.remove();      
      state.bools.set('acer',false);  
    }
    else {
      layer = L.geoJson(acerdata,{
        pane: 'markers',
        pointToLayer: (feature,latlng) => {
          return L.circleMarker(latlng,{            
            color: state.colors.get('markerborder'),     
            fillColor: state.colors.get('acer'),    
            fillOpacity: 0.9,
            pane: 'markers',
            radius: 8,
            weight: 1.5
          });
        },
        onEachFeature: (feature,layer) => {
          layer.bindTooltip(`<strong>Indirizzo esteso: ${feature.properties.Indir_est}</strong>
                             <br>Anno di costruzione: ${feature.properties.Anno_costr}</br>`,
                            {sticky: true,       
                             direction: "auto",  
                             opacity: 0.9});
        }
      }).addTo(state.map); 
      state.bools.set('acer',true);
    }
    updateButtonsAppearance(); 
  });
}

async function setupOtherTypes(type) {
  let response = await fetch(`./${type}.geojson`);
  let data = await response.json();
  let button = document.getElementById(`${type}`);
  let layer = null; 
  state.bools.set(type,false);
  button.addEventListener('click',() => {
    if (state.bools.get(type)) {
      layer.remove();      
      state.bools.set(type,false); 
    }
    else {
      layer = L.geoJson(data,{
        pane: 'markers',
        pointToLayer: (feature,latlng) => {
          return L.circleMarker(latlng,{            
            color: state.colors.get('markerborder'),     
            fillColor: state.colors.get(type),    
            fillOpacity: 0.9,
            pane: 'markers',
            radius: 8,
            weight: 1.5
          });
        }, 
        onEachFeature: (feature,layer) => {
          let ttcontent; 
          if (type == "edifici-patrimonio-comunale") {
            ttcontent = `<strong>Denominazione: ${feature.properties.denominazione}</strong>
                         <br>Subalterni: ${feature.properties.subalterni}</br>
                         <br>Via: ${feature.properties.via}</br>
                         <br>Civico: ${feature.properties.civico}</br>
                         <br>Anno di costruzione: ${feature.properties.annocostruzione}</br>`;
          }
          else if (type.includes("impianti")) {
            ttcontent = `<strong>Nome: ${feature.properties.company}</strong>
                         <br>Info: ${feature.properties.info}</br>
                         <br>Indirizzo: ${feature.properties.address}</br>`;
          }
          else if (type == "aree-attrezzate-sport-libero") {
            ttcontent = `<strong>Nome: ${feature.properties.company}</strong>
                         <br>Attrezzature: ${feature.properties.info}</br>`;
          }
          else {
            ttcontent = `<strong>Nome: ${feature.properties.company}</strong>
                         <br>Indirizzo: ${feature.properties.address}</br>`; 
          }

          layer.bindTooltip(ttcontent,
                            {sticky: true,       
                             direction: "auto",  
                             opacity: 0.9});

          layer.on({
            mouseout: () => {
              layer.closeTooltip();
            },
            click: () => {
              layer.closeTooltip();
            }
          });  
        
          state.map.on('zoomstart movestart',() => {
            layer.closeTooltip();
          });
        }
      }).addTo(state.map); 
      state.bools.set(type,true); 
    }
    updateButtonsAppearance();
  });
}

async function setupAreas(area) {
  let response = await fetch(`./${area}.geojson`);
  let data = await response.json(); 
  let button = document.getElementById(area);
  let layer = null; 
  state.bools.set(area,false);
  button.addEventListener('click',() => {
    if (state.bools.get(area)) {
      layer.remove(); 
      state.bools.set(area,false);
    }
    else {
      layer = L.geoJson(data,{
        pane: area,
        style: {weight: 4,                  
                opacity: 0.8,
                color: state.colors.get(area),
                fillOpacity: 0.6},
        onEachFeature: (feature,layer) => {
          let content;
          switch(area) {
            case "ciclabili": 
              content = `<strong>Nome: ${feature.properties.NOME}</strong>
                         <br>Tipologia: ${feature.properties.TIPOLOGIA}
                         <br>Lunghezza: ${feature.properties.Shape_Leng}`;
              break; 
            case "parchi":
              content = `<strong>Nome: ${feature.properties.PARCOUNICO}</strong>
                         <br>Superficie: ${feature.properties.SUPERFICIE}
                         <br>Istituito con delibera: ${feature.properties.Delibere}`;
              break; 
            case "zone30":
              content = `<strong>Area: ${feature.properties.Area}</strong>
                         <br>Quartiere: ${feature.properties.Quartiere}
                         <br>Stato: ${feature.properties.STATO}`;
              break; 
          }
          layer.bindTooltip(content,
                           {sticky: true,       
                            direction: "auto",  
                            opacity: 0.9});
          
          layer.on('click',() => {
            if (layer.options.fillOpacity === 0.6) {
              layer.setStyle({fillOpacity: 0.8,
                              opacity: 1,
                              weight: 6});
            } 
            else {
              layer.setStyle({fillOpacity: 0.6,
                              opacity: 0.8,
                              weight: 4});
            }
          });

          state.map.on('zoomstart movestart',() => {
            layer.closeTooltip();
          });
        }
      }).addTo(state.map); 
      state.bools.set(area,true);
    }
    updateButtonsAppearance(); 
  });
}

async function setupScuole(scuola) {
  let response = await fetch(`./${scuola}.geojson`);
  let data = await response.json();
  let button = document.getElementById(`${scuola}`);
  let layer = null; 
  state.bools.set(scuola,false);
  button.addEventListener('click',() => {
    if (state.bools.get(scuola)) {
      layer.remove();      
      state.bools.set(scuola,false); 
    }
    else {
      layer = L.geoJson(data,{
        pane: 'markers',
        pointToLayer: (feature,latlng) => {
          return L.circleMarker(latlng,{            
            color: state.colors.get('markerborder'),     
            fillColor: state.colors.get(scuola),    
            fillOpacity: 0.9,
            pane: 'markers',
            radius: 8,
            weight: 1.5
          });
        }, 
        onEachFeature: (feature,layer) => {
          layer.bindTooltip(`<strong>Nome: ${feature.properties.Nome}</strong>
                             <br>Tipo: ${scuola}</br>
                             <br>Amministrazione: ${feature.properties.Amm}</br>
                             <br>Indirizzo: ${feature.properties.Indirizzo}</br>
                             <br>Telefono: ${feature.properties.Telefono}</br>
                             <br>E-mail: ${feature.properties.Email}</br>
                             <br>Ente Gestore: ${feature.properties.Ente_Gestore}</br>`,
                            {sticky: true,       
                             direction: "auto",  
                             opacity: 0.9});

          layer.on({
            mouseout: () => {
              layer.closeTooltip();
            },
            click: () => {
              layer.closeTooltip();
            }
          });  
        
          state.map.on('zoomstart movestart',() => {
            layer.closeTooltip();
          });
        }
      }).addTo(state.map); 
      state.bools.set(scuola,true); 
    }
    updateButtonsAppearance();
  });
}

async function main() {
    await setupMap();

    await setupAcer();

    const types = ["chiese","aree-attrezzate-sport-libero","impianti-sportivi-aperto","impianti-sportivi-coperto","piscine","teatri","edifici-patrimonio-comunale"];
    for (const t of types) {
      await setupOtherTypes(t);
    }    

    const areas = ["ciclabili","parchi","zone30"];
    for (const a of areas) {
      await setupAreas(a);
    }

    const scuole = document.getElementsByClassName('scuola')
    for (const scuola of scuole) {
      await setupScuole(scuola.id); 
    }
}

main(); 