# Is Active Group Switch - NexusTools {#is-active-group-switch-nexustools}

根据你选择的组是否开启，在两个输入之间二选一：组激活时输出 `input_A`，未激活时输出 `input_B`。

用它可以通过开关一个组，在两张图片、两个模型、两段文本或任何其他值之间切换。选中的值原样输出：不做任何转换或复制。

组的选择和读取方式与 [Is Group Active](#doc/nodes/NexusTools_IsGroupActive) 完全相同：相同的按钮、相同的 ⚙ 设置（Groups、Selection、Output、Appearance），以及相同的**激活**规则。按钮下方的一行显示判断结果，以及你此刻加入队列时会发送哪个输入，例如 **Selection status → TRUE → output input_A**；开启 Inverse 时，TRUE 或 FALSE 后面会跟着 **(Inverse)**。旧工作流在内部 `active` 输入上留下的连线，处理方式与 Is Group Active 相同。

![带 input_A、input_B 和组按钮的 Is Active Group Switch：Selection status 为 FALSE，输出 input_B](asset/help/nodes/nexustools_is_group_active_switch_01.webp)

![Is Active Group Switch 的设置面板，与 Is Group Active 的相同](asset/help/nodes/nexustools_is_group_active_switch_02_settings.webp)

## 只运行选中的输入 {#only-the-chosen-input-runs}

判断结果在工作流加入队列时读取。之后只计算选中的那个输入：选中 `input_A` 时，为 `input_B` 提供数据的节点不会为这个开关运行，反过来也一样。改变某个组的状态并再次加入队列：开关随之切换，另一条分支开始运行（如果之前运行过，则直接取自 ComfyUI 的缓存）。

有两种情况不受开关控制：未选中分支中的节点，如果别处也需要它（另一个输出，或两条分支共用的节点），仍然会运行；ComfyUI 缓存中已有的结果也会被复用。

## 输入 {#inputs}

- `input_A`、`input_B`：任意类型。其中一个连接后，另一个输入和 `output` 都会采用它的类型。
- 两者都可以不连接，也可以来自被静音的组：只有选中的那一个必须到达开关。选中的输入缺失时，运行会停止，并给出指明该输入的错误，而不是什么都不发送。
