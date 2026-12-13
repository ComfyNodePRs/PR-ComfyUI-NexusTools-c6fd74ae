# Perspective {#perspective}

Perspectiveは、音をシーンの中に配置するエフェクトです。マイクのすぐ近くや遠く、ドアや壁やガラスの向こう、マスクやヘルメット越し、片耳だけに聞こえる音、近づいてくる音、遠ざかる音、通り過ぎる音を作れます。動く音源にはドップラー効果も付けられます。通り過ぎるサイレンのように、近づく間は音程が上がり、遠ざかる間は下がります。Perspectiveは、距離や障害物と同じように音量、高域、低域、タイミングを変えるもので、部屋の響き（リバーブ）は加えません。

**FX Loader - NexusTools**で**FX**タブを開き（または検索欄に名前を入力し）、**Perspective**をクリックすると、**CHAIN**の末尾に追加されます。Perspectiveを使うファクトリープリセットを追加することもできます（**Presets**タブ、[カタログ](#doc/guides/fx_catalogue)）。設定は、FX Loaderを接続したストリップの**FX**エリア（[Mixer](#doc/nodes/NexusTools_Mixer)のトラックまたはMaster、あるいは[Voice Changer](#doc/nodes/NexusTools_VoiceChanger)のストリップ）にあり、動かしながらリアルタイムで聞けます。FXタブにあるPerspectiveの行の **?** 、またはストリップのFXエリアのタブ列の右端にある **?** から、このページを開けます。

## 使いどころ {#when-to-use-it}

- 画面の外にいる人物、通りの向こうやセットの奥にいる人物：**Distance**に**Level**と**Air**を組み合わせると、小さくこもった「遠い」声になります。
- 隣の部屋、ドアや窓の向こう、車の外から聞こえる声：遮蔽（オクルージョン：音源と聞き手の間にある障害物）のコントロールを使います（**Occl. LP**、**Occl. Loss**、共鳴）。
- ガスマスク、宇宙服のヘルメット、毛布の下からの声：軽い遮蔽に共鳴を加えます。
- 近くて親密な声（ナレーション、ASMR、ポッドキャスト）：**Proximity**が、マイクに口を近づけたときの低域を加えます。
- 近づいてくる、遠ざかる、通り過ぎる車、ドローン、人物：**Motion**と**Doppler**。
- ステレオトラックで、片耳だけに聞こえる心の声や無線：**Ear**。
- 音のまわりの部屋の響き（反射、リバーブの余韻）には[Space](#doc/guides/space)を使います。ホールの中の遠い声にするには、Perspectiveのあとに置きます。電話や無線の音には[Device](#doc/guides/device)、全体的な音色の調整には[Tone](#doc/guides/tone)を使います。モノラルトラックの左右の位置は、[Mixer](#doc/nodes/NexusTools_Mixer)のトラックの**Pan**で決めます。

## 設定 {#settings}

MixerとVoice ChangerのFXエリアでは、**Simple**は主な設定（**Motion**、**Distance**、**From**、**To**、**Start**、**Duration**、**Air**、**Occl. LP**、**Occl. Loss**）だけを、**Advanced**はすべての設定を表示します。隠れた設定も値はそのままで、効果は続きます（[FXのコントロール](#doc/nodes/NexusTools_Mixer#fx-controls)を参照）。

- **Profile**：**Default**に続いて、ファクトリープリセットでのPerspectiveの設定が、そのプリセット名で並びます（**Close**、**Near**、**Distant**、**Very Distant**、**Behind Door**、**Behind Wall**、**Behind Glass**、**Next Room**、**Outside Vehicle**、**Inside Vehicle**、**Muffled**、**Through Mask**、**Through Helmet**、**Left Ear**、**Right Ear**、**Approaching**、**Moving Away**、**Doppler**、**Tinnitus**、**Voice Over**、**Radio Announcer**、**Podcast**）。その後に自分のプリセットが並びます。コントロールを動かすと、プロファイルが変更済みと表示されます（例：**Behind Door · Modified**、または**Custom**）。**Save Profile** / **Load Profile**については[FXプリセット](#doc/nodes/NexusTools_Mixer#fx-presets)を参照してください。
- **Motion**（デフォルト**Static**）：**Static**では、音源は**Distance**の位置にとどまります。**Approaching**では**From**から**To**へ、**Moving Away**では**To**から**From**へ移動します。**Pass-By**では、聞き手の前を通り過ぎます。動きの始めと終わりは**From**の距離、中間で**To**（最も近い距離）になります。
- **Distance**（Staticのときに表示、0.05〜500 m、デフォルト5 m）：音源までの距離です。**遠くする**と、小さく（**Level**による）、こもった音（**Air**による）になります。**近くする**と、大きく明るくなります。**Ref.** より近づけると、元の音より大きくなります。
- **From**（動きがあるときに表示、0.5〜500 m、デフォルト20 m）：Approaching / Moving Awayでは遠い側の距離、Pass-Byでは両端の距離です。
- **To**（動きがあるときに表示、0.5〜500 m、デフォルト1.5 m）：Approaching / Moving Awayでは近い側の距離、Pass-Byでは最も近づいたときの距離です。
- **Start**（動きがあるときに表示、0〜600 s、デフォルト0.5 s）：動きが始まる時刻を、タイムライン上の秒数で指定します。Approaching / Moving Awayでは、それより前は音源が最初の距離で待っています。Pass-Byでは、音源はずっと一定の速さで動き続けていて、**Start**の時点で**From**の位置にいます。
- **Duration**（動きがあるときに表示、0.1〜600 s、デフォルト4 s）：動きが続く時間です。ApproachingとMoving Awayは、なめらかに動き出してなめらかに止まり、その後は最後の距離にとどまります。Pass-Byは、そのあとも遠ざかり続けます。**短くする**と、動きが速くなり、ドップラー効果が強くなります。
- **Doppler**（動きがあるときに表示、0〜100 %、デフォルト100 %）：動く音源の音程の変化の強さです。**100 %** では、音速343 m/sで計算した現実どおりの効果になります。**下げる**と、音程の変化が小さくなります。**0 %** では変化しません。
- **Ref.**（Reference distance、基準距離、0.1〜10 m、デフォルト1 m）：音が元の音量のまま聞こえる距離です。これより遠くなると、**Air**で高域がこもり始めます。
- **Level**（Level Follow、0〜100 %、デフォルト100 %）：音量が距離にどれだけ従うかです。**100 %** では自然の法則どおり、**Ref.** より先で距離が2倍になるごとに-6 dB下がります（Ref.が1 mのとき、5 mで約-14 dB）。**下げる**と、下がり方がゆるやかになります。**0 %** では音量は変わらず、音色とタイミングだけが変わります。
- **Air**（Off / On、デフォルトOn）：距離を伝わる間に空気に吸収される高域です。約5 kHzより上の周波数を、**Ref.** より先で1 mごとに0.08 dB、最大24 dBまで下げます。近くではほとんど分かりませんが、50〜100 mを超えるとはっきりこもります。
- **Proximity**（-12〜+12 dB、デフォルト0 dB）：マイクを口のすぐ近くに置いたときに増える低域です。約120 Hzより下の周波数を持ち上げたり削ったりします。**上げる**と、暖かく太い「マイクに近い」声になります。**下げる**と、遠くのマイクや小さなマイクで録ったような細い声になります。**Distance**には連動しないので、自分で設定します。
- **Occl. LP**（Occlusion Low-Pass、0〜20000 Hz、デフォルトOff）：障害物（ドア、壁、マスク）を通り抜けられる最も高い周波数です。それより上はすべてカットされます。0で**Off**になります。**下げる**と、よりこもった音になります（目安は壁で400 Hz前後、ドアで900 Hz前後、ガラスで3500 Hz前後）。**上げる**と、薄い障害物になります。
- **Occl. Slope**（Occlusion Slope。**Occl. LP**がオンのときに有効、**12 dB/oct**または**24 dB/oct**、デフォルト12 dB/oct）：**Occl. LP**より上の高域を、どれだけ急にカットするかです。**24 dB/oct**は厚く頑丈な障害物、**12 dB/oct**はよりやわらかく、ガラスや布に自然です。
- **Occl. Loss**（Occlusion Loss、0〜60 dB、デフォルト0 dB）：障害物を通り抜けるときに失われる音量です。**Occl. LP**の値に関係なく効きます。
- **Res. Freq**（Resonance Frequency、0〜8000 Hz、デフォルトOff）：障害物そのものが鳴る共鳴の高さです（ドアのボンという響き、ヘルメットのキーンという鳴り）。0で**Off**になります。
- **Res. Gain**（Resonance Gain。**Res. Freq**がオンのときに有効、-12〜+18 dB、デフォルト0 dB）：共鳴を強めるか弱めるかです。0 dBでは、共鳴は何もしません。
- **Res. Q**（Resonance Q。**Res. Freq**がオンのときに有効、0.3〜10、デフォルト1.5）：共鳴の幅の狭さです。**上げる**と、幅が狭く、よく鳴る音になります。**下げる**と、幅の広い色付けになります。
- **Ear**（**Both**、**Left**、**Right**、デフォルト**Both**）：ステレオトラックで、片方の耳に聞こえる音にします。反対側の耳には、こもって7 dB小さく、0.65 ms遅れた音が届きます（頭の陰になるため）。モノラルトラックはモノラルのままなので、**Pan**で位置を決めてください。

## 設定の組み合わせ方 {#how-the-settings-work-together}

- エフェクトの中の処理の順番は、障害物（**Occl. LP**、共鳴、**Occl. Loss**）、**Proximity**、距離（**Air**、ドップラー効果の遅れ、**Level**）、最後に**Ear**です。
- **Distance**（動きがあるときは、変化していく距離）が**Level**と**Air**を動かし、どちらも**Ref.** から測ります。**Level**が0 %で**Air**がOffなら、静止した音源に対して**Distance**は何もしません。
- 障害物のプリセット（**Behind Door**〜**Through Helmet**）では、**Distance**が**Ref.** と同じ（1 m）なので、音量の変化は**Occl. Loss**からだけ生じます。距離のプリセットは、意図的に音量を変えています（遠い声は小さい）。近い声のプリセット（**Close**、**Voice Over**、**Radio Announcer**、**Podcast**）は、**Level**を0 %、**Air**をOffにして音量を保っています。
- **Default**は、5 mの位置にある音源で**Level**が100 %です。Perspectiveを加えると、音が約14 dB小さくなります。トラックを上げるか、**Level**を下げて補ってください。
- 動きがあるとき、**Doppler**は、音源が最も近い点から離れているほど音を遅れて届かせます（100 %で、343 mごとに約1 s）。現実と同じように、この変化する遅れから音程の変化が生まれます。
- ステレオトラックでは、**Pass-By**は通り過ぎるのに合わせて、音源を左から右へ動かします。

## 映像作品での使い方 {#cinematic-uses}

- 画面の外の声：**Distant**（8 m、**Level** 50 %）または**Very Distant**（30 m）。部屋の響きには、そのあとに[Space](#doc/guides/space)を加えます。
- 隣の部屋での口論：**Behind Wall**（**Occl. LP** 400 Hz、24 dB/oct、**Occl. Loss** 14 dB、120 Hzの共鳴）または**Next Room**（1500 Hz、6 dB）。
- ドアをノックしながら話す人：**Behind Door**（900 Hz、24 dB/oct、8 dB、250 Hzの共鳴）。
- ショーウィンドウや調整室のガラス越し：**Behind Glass**（3500 Hz、12 dB/oct、10 dB、2200 Hzの幅の狭い鳴り）。
- 車の中や車の外：**Inside Vehicle**、**Outside Vehicle**。
- ガスマスクや宇宙飛行士：**Through Mask**（4500 Hzの軽いカット）、**Through Helmet**（2500 Hzに、650 Hz・+8 dBの共鳴）。無線の音にするにはDeviceと組み合わせます。
- ナレーションやポッドキャスト：**Voice Over**、**Radio Announcer**、**Podcast**（0.3 m、**Proximity** +2〜+5 dB、音量はそのまま）。
- 通り過ぎる車：**Doppler**（Pass-Byで、4.6 sかけて30 mから3 mまで）。到着や出発には**Approaching**と**Moving Away**（4.2 sかけて25 mから1.5 mまで）。**Start**をシーンのタイミングに合わせます。
- 爆発のあとの耳鳴り：**Tinnitus**プリセット（Creativeファミリー）が、Perspectiveのこもらせ方を使っています。

## 制限事項 {#limitations}

- 部屋のシミュレーションでも、3Dパンナーでもありません。反射、高さ、前後の区別はありません。部屋の響きには[Space](#doc/guides/space)を使ってください。
- **Ear**とPass-Byの左右の移動は、ステレオトラックでのみ働きます。モノラルトラックはモノラルのままです。
- **Doppler**がオンのとき、音源が遠い間は音が遅れて届きます（500 mで最大約1.5 s）。Approachingの音は始まりが遅れ、Moving AwayやPass-Byの音は終わりがオーディオの終わりからはみ出します。Perspectiveには**Extend**がないため、その部分は最後にフェードアウトします。ただし、同じチェーンの別のエフェクトで**Extend**がオンになっていれば（MixerのトラックまたはMaster上で）、余韻が残ります。
