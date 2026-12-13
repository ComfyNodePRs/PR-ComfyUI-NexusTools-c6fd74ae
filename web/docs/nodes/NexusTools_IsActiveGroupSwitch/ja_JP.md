# Is Active Group Switch - NexusTools {#is-active-group-switch-nexustools}

Is Active Group Switchは、選んだグループがオンかどうかで2つの入力のどちらかを選ぶノードです。グループがアクティブなら`input_A`、そうでなければ`input_B`を出力します。

グループをオンまたはオフにするだけで、2つの画像、モデル、テキストなど、どんな値でも入れ替えられます。選ばれた値は入ってきたまま出力され、変換もコピーもされません。

グループの選び方と読み取り方は[Is Group Active](#doc/nodes/NexusTools_IsGroupActive)とまったく同じです。同じボタン、同じ⚙の設定（Groups、Selection、Output、Appearance）、**active**についての同じルールを使います。ボタンの下の行には、答えと、いまキューに追加した場合に送られる入力が表示されます（例：**Selection status → TRUE → output input_A**）。Inverseがオンのときは、TRUEまたはFALSEの後に **(Inverse)** が付きます。古いワークフローで内部の`active`入力に残っているリンクは、Is Group Activeと同じように扱われます。

![input_A、input_Bとグループボタンを備えたIs Active Group Switch：Selection status FALSE、output input_B](asset/help/nodes/nexustools_is_group_active_switch_01.webp)

![Is Active Group SwitchのSettingsパネル（Is Group Activeと同じ）](asset/help/nodes/nexustools_is_group_active_switch_02_settings.webp)

## 選ばれた入力だけが実行される {#only-the-chosen-input-runs}

答えはワークフローをキューに追加したときに読み取られ、選ばれた入力だけが計算されます。`input_A`が選ばれれば、`input_B`につながるノードはこのスイッチのためには実行されません。逆も同じです。グループの状態を変えてもう一度キューに追加すると、スイッチがそれに従い、もう一方のブランチが実行されます（以前に実行していれば、ComfyUIのキャッシュから取り出されます）。

スイッチでは制御できないケースが2つあります。選ばれなかったブランチのノードでも、ほかの何か（別の出力、または両方のブランチが共有するノード）が必要とすれば実行されること、そしてComfyUIがすでにキャッシュに持っている結果は使い回されることです。

## 入力 {#inputs}

- `input_A`、`input_B`：任意の型。一方を接続すると、もう一方の入力と`output`がその型になります。
- どちらも未接続のままでも、ミュートしたグループから来ていてもかまいません。スイッチに届いている必要があるのは、選ばれた入力だけです。選ばれた入力が欠けている場合は、何も送らずに済ませるのではなく、その入力名を示すエラーで実行が止まります。
