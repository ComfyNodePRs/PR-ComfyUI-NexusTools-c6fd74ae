# 映像作品向けFXカタログ {#cinematic-fx-catalogue}

映画や動画のために用意された、すぐに使える音の処理です。無線や電話、部屋や場所の響き、距離や壁越しの音、怪物や夢の中の声、放送らしい仕上げなどがそろっています。[FX Loader](#doc/nodes/NexusTools_FxLoader)の**Presets**タブには131のファクトリープリセットがあり、123の単体の処理と8つの組み合わせが、ファミリー別に並んでいます。プリセットをクリックするとチェーンの末尾に追加されるので、あとはショットに合わせて調整します。

- **プリセットにマウスを重ねる**と、ツールチップが表示されます。何に使うものか、どんな音になるかに続いて、プリセットを構成するエフェクトが処理順に並びます。
- **検索**：**Presets**タブでは、プリセット名またはファミリー名の一部を入力します。**FX**タブでは、プリセット名を入力すると、そのプリセットが使うエフェクトが見つかります（*Walkie-Talkie*と入力すると、Device、Radio Events、Gainが表示されます）。

## ファミリー {#families}

| ファミリー | プリセット |
| --- | --- |
| Device | Walkie-Talkie, CB Radio, Police Radio, Military Radio, Aircraft Radio, Vintage Telephone, Mobile Phone, Speakerphone, Intercom, Megaphone, PA System, AM Radio, FM Radio, Vintage TV, Television, Laptop, Hearing Aid, Helmet Comms, Gramophone |
| Transmission | Static, Crackle, Dropout, Signal Fading, Interference, Radio Tuning, Electrical Hum, Digital Glitch, Packet Loss, Codec Degradation, Clipping, Feedback, Bad Reception, Signal Lost |
| Radio Events | PTT Click, Squelch Burst, Squelch Tail, Roger Beep, Repeater Courtesy Tone, Custom Start and End, All Events Combined |
| Space | Recording Studio, Small Room, Living Room, Kitchen, Bathroom, Office, Corridor, Stairwell, Basement, Bunker, Warehouse, Theatre, Movie Theatre, Concert Hall, Hall, Church, Cathedral, Cave, Tunnel, Sewer, Parking Garage, Car Interior, Aircraft Cabin, Elevator, Forest, Open Field, City Street, Canyon, Canyon Echo, Underwater |
| Perspective | Close, Near, Distant, Very Distant, Behind Door, Behind Wall, Behind Glass, Next Room, Outside Vehicle, Inside Vehicle, Muffled, Through Mask, Through Helmet, Left Ear, Right Ear, Approaching, Moving Away, Doppler |
| Creative | Echo, Reverb, Reverse Reverb, Ghost, Demon, Robot, Android, Alien, Cyborg, Monster, Inner Voice, Dream, Memory, Hallucination, Telepathy, Double Voice, Anonymous, Slow Motion, Tinnitus, Hearing Loss |
| Processing | Clean Dialogue, Cinema Dialogue, Advertising, Movie Trailer, Documentary, Voice Over, Radio Announcer, News Broadcast, Street Interview, Podcast, ASMR, Vintage Recording, Early Talkies, Analog Tape, Vinyl |
| Combination | Police Radio in Office, Phone Call from Cathedral, Echo then Space, Walkie Bad Reception, Megaphone in Parking Garage, Demon in Cathedral, Behind Wall then Dream, Early Talkies Vinyl |

## プリセットの仕組み {#how-a-preset-works}

- プリセットは、そのエフェクトを順番どおりにチェーンへ追加します。追加されたエフェクトは、オレンジの★が付いた1つの折りたたみグループにまとまります。グループの中でも各エフェクトは独立しているので、調整したり、**OFF**にしたり、プリセット内で移動したり、削除したりできます。（Gainを除き）別の**Profile**を選ぶこともできます。何かを変更すると、マークが赤くなり、名前に **· Modified** が付きます。
- エフェクトの設定は、FX Loaderを接続したストリップ（[Mixer](#doc/nodes/NexusTools_Mixer#eq-and-fx)のトラックまたはMaster、あるいはVoice Changerのセクション）の**FX**エリアで編集します。そこでは、1つのプリセットのエフェクトが枠でひとまとめに囲まれます。
- プリセットの最後にある**Gain**は、処理後の音量を元の話し声とほぼ同じに戻すためのものです。自由に変更・削除できます。
- プリセットは組み合わせて使えます。いくつも追加したり、並べ替えたり、**Combination**から始めたりできます。できあがったチェーンは**Save Chain**で保存できます（[My Presets](#doc/nodes/NexusTools_FxLoader#save-chain-and-my-presets)）。

## 長さと同期 {#duration-and-synchronization}

- デフォルトでは、オーディオの長さは変わりません。リバーブの響き、Echoの繰り返し、無線の終了音は、後に続く無音の中で鳴り続け、オーディオの終わりでフェードアウトします。
- **Extend**（Space、Echo、Radio Eventsにあります）をオンにすると、余韻を最後まで残します。MixerのトラックやMaster、Voice ChangerのMasterが、リアルタイム再生でも実行結果でも、その分長くなります。Voice ChangerのNew voiceセクションやOriginal voiceセクションでは、セクション自身の出力は長くなりますが、変換に送られる声の長さは変わりません。
- 無線の終了音を含むプリセットは**Extend**がオンになっているので、最後の送信の終了音はオーディオの後に聞こえます。
- オーディオの始まりは決して動かないので、音声と映像の同期は保たれます。

## 知っておくと便利なこと {#good-to-know}

- **Custom Start and End**には、自分で用意した音が必要です。そのRadio Eventsエフェクトの**Start File**と**End File**で選んでください。
- **Anonymous**は演出用の声の変装で、匿名性を保証するものではありません。
- **Codec Degradation**は質の悪いデジタル電話回線をまねたもので、本物のコーデックではありません。
