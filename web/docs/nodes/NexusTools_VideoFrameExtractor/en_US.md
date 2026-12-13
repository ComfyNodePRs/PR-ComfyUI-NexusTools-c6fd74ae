# Video Frame Extractor - NexusTools

Save frames of a video's **original source** as PNG files: the first or last frame, the frame at the playhead, a range, or all of them, from the whole video or from the regions drawn on [Load Video](#doc/nodes/NexusTools_LoadVideo).

Use it to get still images at full quality: a picture to retouch, a thumbnail, or a Last Frame image for [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator). Its **Extract** button starts the export at once, without Queue Prompt, and frames are decoded one at a time, so even a long export uses little memory. The node has **no output** (no IMAGE, no batch of frames in memory) and does nothing when a workflow runs.

![Video Frame Extractor on its Regions tab: two regions, their options and previews, and Extract](asset/help/nodes/nexustools_video_frame_extractor_01_main.webp)

## Connections

| Socket | What it is |
| --- | --- |
| `video` | The `video` output of Load Video. |
| `video_frames` | The `video_frames` output of Load Video. |
| `region_plan` | The `region_plan` output of Load Video. Needed for the **Regions** tab. |

The sockets only tell the node **which Load Video to follow**: no frame travels through them, and `generate_video_frames` is not needed.
One socket is enough for the **Video** tab; the **Regions** tab needs `region_plan`. Every connected socket must come from the same Load
Video, otherwise Extract stays disabled and the line beside it names the sockets to fix.

The node follows that Load Video **live**, without a Run: its file, frame rate, playhead and regions. The line under Destination shows
the file, its number of frames, its frame rate and its duration. Changing the file, moving the playhead or drawing a region updates the
node at once, and nothing is ever written back to Load Video.

## Video tab

Exports from the **entire source file**; frame 1 is its first frame. No region is needed. **FULL**, **TRIM**, **MERGE**, **Video
Black**, `force_fps`, `max_frames`, `skip_first_frames`, resizing and flips are all ignored: each PNG is the frame as the file holds it, at
the file's own size.

## Regions tab

Shows one framed section per region drawn on Load Video, in time order: **Region 1**, **Region 2**..., with its source frames and its
length. Regions that touch count as one, as they do on Load Video. Like the Video tab, this tab reads the original source's frames:
FULL, TRIM, MERGE and Video Black change nothing here.

Each region has its **own** options, Range, previews, Extract button and export history, and each Extract exports that region alone.

**Range** counts inside the region, while **file names and captions always give the source frame**. For a region covering source
frames 57 to 92 (36 frames):

| Range field | Source frame | File |
| --- | --- | --- |
| Start Frame 1 | 57 | `RG_00005_R01_range_0057.png` |
| Start Frame 3 | 59 | `RG_00005_R01_range_0059.png` |
| End Frame 5 | 61 | `RG_00005_R01_range_0061.png` |

### When a region changes

| On Load Video | In this node |
| --- | --- |
| A region is moved or resized | It keeps its options. First, Last and Range then point to other source frames, the previews follow, and the next export's folder carries the new frames. |
| A region moves before or after another | The regions are numbered again in time order; options stay with their region. The next folders and files use the new number. |
| A region becomes shorter than Range's Start Frame | Range gives nothing for this region; the line beside Extract says so when no other option names a frame. |
| A region is drawn | It starts with nothing checked. |
| A region is removed | Its section disappears; the other regions keep their options. Undo brings it back with its choices. |

An export in progress and the files already written are never affected: an export uses what the node showed when Extract was clicked.

## Extraction options

Check any combination of options; together they make one export.

| Option | What it exports | Example |
| --- | --- | --- |
| **First Frame** | The first frame of the video, or of the region. | The clean start of a shot, as a starting picture. |
| **Last Frame** | The last frame of the video, or of the region. | The end of a clip, to continue from it. |
| **All Frames** | Every frame of the video, or of the region. | A region of 36 frames gives 36 PNG files. |
| **Range** | The frames from **Start Frame** to **End Frame**, both included. | Start Frame 10 and End Frame 12 give 3 PNG files. |
| **Playhead** | The frame at Load Video's playhead when Extract is clicked. | Pause on the exact picture you want, then Extract. |

In the Range fields, **↑** / **↓** or the mouse wheel (while the field has the focus) move by one frame, and **Shift** with an arrow by ten; a
typed number applies on **Enter** or when you leave the field. Values stay between 1 and the number of frames, and End Frame never goes
before Start Frame.

**Playhead on the Regions tab**: the option exports a frame only for a region holding the playhead's current source frame. For any other
region the section says **Playhead (frame N) is outside this region**, and its other options still export.

A frame chosen by two options gives two files, one per option, and is decoded once.

## Previews

**First**, **Last**, **Start** and **End** of Range, and **Playhead** each show a thumbnail with its source frame number, for example
`Start · 59`. **All Frames** shows no thumbnail, only its number of frames.

Thumbnails sit in 16:9 boxes of 160 × 90 px; a video of another shape keeps its proportions, with bars around it. Four fit on one row at
a new node's width of 720 px; the fifth goes to the next row, unless you widen the node. A node saved narrower keeps its width and wraps
sooner.

Previews never affect the export: each PNG is written from the source at full size.

## Destination

**Destination** is at the top of the node and belongs to this node. Empty, the node uses the **Default Output Directory**, shown grayed in
the field, whose factory value is `Output`. The line beside Extract shows where the next export goes.

| You write | Where it goes |
| --- | --- |
| `Output` | ComfyUI's output folder itself. |
| `Output/Frames` or `Frames` | The folder `Frames` inside it, made if needed. |
| `D:/Frames` | That folder. A full path is accepted only from the computer ComfyUI runs on. |
| `\\server\share\frames` | That network folder (UNC), under the same condition, if Windows can reach it. |

**Browse…** opens Windows' folder dialog **on the computer ComfyUI runs on**, not on the computer showing the browser, at the current
destination. A folder inside ComfyUI's output folder is written as `Output/...`, any other as its full path. Closing the dialog changes
nothing. If it is hidden behind another window, click **Browse…** again: it comes to the front.

### Folders and file names

Each export makes **its own new folder** in the destination. Each file name starts with the video's name, followed by the region when there
is one, the option and the source frame:

```text
output/
├── RG_00005_VIDEO_0001/
│   ├── RG_00005_first_0001.png
│   ├── RG_00005_range_0120.png
│   ├── RG_00005_range_0121.png
│   ├── RG_00005_playhead_0200.png
│   └── RG_00005_last_0240.png
├── RG_00005_VIDEO_0002/
│   └── RG_00005_playhead_0057.png
└── RG_00005_REGION_01_0057-0092_0001/
    ├── RG_00005_R01_first_0057.png
    └── RG_00005_R01_last_0092.png
```

- `RG_00005` is the name of the file in Load Video, without its extension. Accents and spaces are kept; only characters Windows refuses
  become `_`.
- `VIDEO` is the Video tab. `REGION_01_0057-0092` is Region 1 and its first and last source frames.
- `R01` is the region's number; the options are `first`, `last`, `all`, `range` and `playhead`.
- Frame numbers start at 1 and have at least four digits, more for a video of 10,000 frames or longer.

**Extracting again never overwrites anything**: the last counter of the folder name is the highest existing one plus 1, an incomplete
export's included, and a gap is never filled. If you delete the folder with the highest counter, its number is free again.

## Progress, history and Cancel

A running export shows its progress under its Extract button, for example **Exporting 12 / 100 PNG**, with the folder, a progress bar
and **Cancel**. Several exports can run at once, and you can keep working: previews stay live, and nothing you change affects a running
export. Each Extract lists its last three exports. This history belongs to the open page: a reload clears it, without stopping an export
already running.

**Cancel** stops that export; ComfyUI's queue cancel buttons do not. The PNG files already written are kept, and the folder gets
`_incomplete` at the end of its name, for example `RG_00005_VIDEO_0003_incomplete`. If nothing was written, the folder is removed. A
failed export, for example on a full disk, is treated the same way and shows its error.

### Long videos

- Memory stays about flat, whatever the export's length: frames are decoded and written one at a time.
- **Disk space is not checked in advance.** PNG is lossless and its size depends on the resolution and the picture, so try a Range first to
  estimate the size per frame.
- **All Frames** gives one file per frame: one hour at 30 fps is 108,000 PNG files in one folder. Some applications get slow opening such a
  folder.

## Settings

The **⚙** of the node opens **Video Frame Extractor Settings**, with a draft of this node's Destination and
[preview colors](#preview-colors). Nothing is saved until you save; the colors show on the node while you change them.

| Control | What it does |
| --- | --- |
| **Browse…** | Puts the chosen folder in the draft, without saving it. |
| **Reset** | Empties the Destination of the draft (once saved, the node follows the Default Output Directory again) and puts in it the colors new nodes start with. |
| **Factory reset** | Puts `Output` and the factory colors in the draft. Nothing else changes. |
| **Save** | Writes the draft to **this node** (Destination and colors), as one Undo step. |
| **Save as default** | Does the same, then makes the draft's colors the ones every **new** node starts with, and its Destination the **Default Output Directory**. An empty Destination leaves that default as it is. |
| **×**, **Escape**, a click or the wheel outside | Closes the panel; the draft is lost and the node shows its own colors again. |

The Default Output Directory is also in *Settings > NexusTools > Video Frame Extractor*. Changing it updates at once every node with an
**empty** Destination. A Destination set on a node is **never overwritten**, including the one **Save as default** has just written to the
current node: that node keeps it even if the default changes later.

## Preview colors

Five colors, in the **Preview Colors** section of the node's ⚙ panel, tint the option labels and the thumbnail captions, never the
pictures:

| Color | Default | What it colors |
| --- | --- | --- |
| **First Frame** | `3fcfae` | First Frame's label and caption. |
| **Last Frame** | `f2a541` | Last Frame's label and caption. |
| **Playhead** | `62c9f2` | Playhead's label and caption. |
| **Range Start** | `b9a3f5` | Range's label, and its Start caption. |
| **Range End** | `b9a3f5` | Range's End caption. |

Each node has its own colors. A new node starts with the colors saved by **Save as default**, which *Export node defaults* and *Import
node defaults* (*Settings > NexusTools > Node Defaults*) carry; changing them never changes a node that exists. A node saved before
these colors moved to its panel keeps the ones it was shown with.

![The Video Frame Extractor Settings panel: Destination and Preview colors](asset/help/nodes/nexustools_video_frame_extractor_02_settings.webp)

## Examples

**One frame of a video**: connect `video` from Load Video, move Load Video's playhead to the picture, check **Playhead** on the Video tab,
and click **Extract**.

**The start and end of a region**: draw the region on Load Video and connect `region_plan`. On the **Regions** tab, check **First Frame**
and **Last Frame** in that region's section, then click its **Extract**.

**A Range from one region**: in that region's section, check **Range**, then set Start Frame and End Frame, counted from the region's
start. The thumbnails and the file names show the source frames.

**Every frame of a video**: check **All Frames** on the Video tab, make sure the destination's disk has room, and click **Extract**.

**A frame edited outside ComfyUI**: extract it, edit the PNG in your image editor, then load it with ComfyUI's Load Image node. For
example, connect that node to a region's **First Frame** or **Last Frame** socket on
[Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) and choose **External**.

## Limitations and troubleshooting

- The video must be in ComfyUI's input folder, as Load Video uses it. Video files with a variable frame rate are supported: their frames
  are found by their timestamps.
- **Browse…** exists on Windows only. It is refused from another computer, and when ComfyUI runs as a Windows service. Type the folder
  in Destination instead.
- From another computer, Destination can only be inside ComfyUI's output folder.
- If ComfyUI itself is closed during an export, the folder keeps the PNG files already written, without `_incomplete` in its name.

| Message | What to do |
| --- | --- |
| **Connect video (or another output) of a Load Video - NexusTools** | Connect a socket to Load Video. |
| **The Load Video shows no file** | Choose a video on Load Video. |
| `<file>: not found` | The file left ComfyUI's input folder: choose it again on Load Video. |
| **Regions tab unavailable: connect region_plan from the Load Video** | Connect `region_plan` from the same Load Video. |
| **No region is drawn on the Load Video** | Draw a region, or use the Video tab. |
| **... does not come from the Load Video #N the frames come from** | Connect all the listed sockets to the same Load Video. |
| **Check what to export** | Check at least one option. |
| **The playhead is outside this region** | Move the playhead into the region, or check another option. |
| **Range starts after the region's N frames** | Lower Start Frame. |
| **... changed on disk after the node read it** | The file was replaced: wait for the preview to show it again, then click Extract. |
| **... is accepted only from the computer ComfyUI runs on** | Use a folder inside ComfyUI's output folder, or work from that computer. |
| **... holds a folder name Windows refuses** / **... goes outside ComfyUI's output folder** | Correct the folder in Destination. |
| **... cannot be used** | The folder cannot be made or written: check the path, the permissions and the disk. |
