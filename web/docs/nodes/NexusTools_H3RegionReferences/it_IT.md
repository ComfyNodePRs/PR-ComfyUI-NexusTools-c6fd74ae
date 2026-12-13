# H3 Region Conditioning - NexusTools {#h3-region-conditioning-nexustools}

Trasforma ogni regione pianificata da [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) nell'input da cui MiniMax H3 la genera. Dal `region_context` del Generator costruisce il conditioning della regione (ciò che il sampler segue: prompt, primo fotogramma, guide, ancora finale e riferimenti) e il suo latent vuoto (lo spazio vuoto in cui H3 genera, alla dimensione e alla lunghezza giuste).

Mettilo tra Regions Generator e il sampler. Viene eseguito una volta per ogni regione da generare, usa solo i nodi MiniMax H3 di ComfyUI e non ha un pannello delle impostazioni. Non devi collegare a mano guide o dimensioni.

![H3 Region Conditioning: gli input clip, region_context, vae e audio_vae, task e ref_image_size, e gli output positive e LATENT](asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp)

## Collegamenti {#connections}

| Socket | Cos'è |
| --- | --- |
| `clip` (input) | L'encoder di testo H3. |
| `region_context` (input) | L'output `region_context` del Regions Generator. |
| `vae` (input, opzionale) | Il VAE video H3. Serve appena una regione contiene un'immagine: un primo fotogramma, una guida video, un'ancora finale, un'immagine o un video di riferimento. |
| `audio_vae` (input, opzionale) | Il VAE audio H3. Serve appena una regione contiene un suono: una guida audio, un audio o una colonna sonora di riferimento. |
| `positive` (output) | Il conditioning, per l'input positive del sampler. |
| `LATENT` (output) | Il latent vuoto alla dimensione e alla lunghezza della regione, per il sampler. |

La dimensione è quella dei fotogrammi di Load Video e la lunghezza è quella calcolata dal Regions Generator, quindi le clip entrano nel
[Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler) così come sono.

## task {#task}

Scegli il task che corrisponde al checkpoint H3 che hai caricato:

| Valore | Cosa costruisce |
| --- | --- |
| `ref2va` (predefinito) | H3 Reference to Video, con i riferimenti della regione numerati come li mostra il Regions Generator. Il primo fotogramma viene aggiunto come guida nel latent, solo al fotogramma 0: l'encoder di testo non lo vede, quindi non equivale a `fl2va`. Non ancora validato su GPU. |
| `fl2va` | H3 Image to Video: l'encoder di testo vede il primo fotogramma, che viene anche ancorato come keyframe. Non legge alcun riferimento. |

## ref_image_size {#ref-image-size}

Solo con `ref2va`, per le immagini di riferimento: `max` (predefinito) conserva fino a 2048 px sul lato corto (più dettaglio, più lento,
più VRAM); `match` riduce ciascuna all'area in pixel della generazione.

## Guide e ancora finale {#guides-and-end-anchor}

Una guida è un'immagine o un suono originale che H3 deve seguire a un dato fotogramma. Dopo il conditioning, il nodo aggiunge le guide
video e audio della regione a `guide_index` e la sua ancora finale a `end_anchor_index`, come le ha previste il Regions Generator (Keep,
**Last Frame Anchor**, First / Last Frame External). Non passare queste guide anche a un nodo **Add Guide** dopo questo: l'immagine
verrebbe ancorata due volte.

Con **Continue**, i 5 fotogrammi prima della regione non vengono aggiunti come guida: vengono scritti all'inizio del latent e restano lì
invariati mentre H3 genera il resto, così H3 li prosegue invece di ridisegnarli. Il loro suono resta una guida al fotogramma 0.

## Messaggi {#messages}

| Messaggio | Cosa fare |
| --- | --- |
| **first_frame needs the vae input** (o `video_guide`, `end_anchor`) | Collega il VAE video H3 a `vae`. |
| **references need task ref2va: H3 fl2va does not read them** | Scegli `ref2va` e il suo checkpoint, oppure metti su Off i riferimenti della regione nel Regions Generator. |
| **reference images and videos need the vae input** | Collega `vae`. |
| **reference audio and soundtracks need the audio_vae input** | Collega `audio_vae`. |
| **audio_guide needs the audio_vae input** | La regione guida la generazione con il proprio suono (oppure, con Continue, con il suono che la precede): collega il VAE audio H3 a `audio_vae`. |
| **... and ... both anchor a picture at frame N** | Due immagini cadono sullo stesso fotogramma: cambia le impostazioni della regione nel Regions Generator. |
