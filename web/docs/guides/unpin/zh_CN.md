# Unpin {#unpin}

取消固定（Unpin）会解除节点或组的固定，让它可以重新移动和调整大小。NexusTools 在 ComfyUI 自带的选择工具箱（选中内容上方出现的小工具栏）中加了一个 **Unpin** 按钮，点一下就能取消固定选中的节点和组。对组来说，省下的步骤最多：

- **不用 NexusTools 时**：右键点击组 → **Edit Group** → **Unpin**。
- **用 NexusTools 时**：选中组 → 在选择工具箱中点击 **Unpin**。

NexusTools 自己并不取消固定任何东西：这个按钮执行的是 ComfyUI 自带的 **Pin/Unpin Selected Items** 命令，所以结果与 ComfyUI 本身的取消固定完全一样。它适用于所有节点和组，无论是不是 NexusTools 的。

![选择工具箱，Unpin 按钮位于右起第二个](asset/help/nodes/nexustools_unpin_01_main.webp)

## 使用方法 {#how-to-use-it}

1. 选中一个或多个全部已固定的组或节点（见 [Pin](#doc/guides/pin)）。
2. 在选择工具箱中点击 **Unpin**（带斜杠的图钉图标）。

之后这个按钮会重新变成 **Pin**。

## 会有什么变化 {#what-changes}

取消固定的组可以重新移动和调整大小。

取消固定的节点可以重新移动、调整大小和折叠，标题旁的图钉标记消失，并重新跟着所在的组一起移动。

其他都不变：输入、组件和输出都保留。工作流会保存这一改动：下次打开时，该项目是未固定的。

## 何时使用 {#when-to-use-it}

- 一键解除组的固定，不用打开它的右键菜单。
- 重新整理一个用 Pin 锁定了布局的工作流。
- 调整已固定的 Mixer 或 Speaker Diarization 节点的大小。

## 限制 {#limits}

- 只有在选中的节点和组全部已固定时，才显示这个按钮。如果选中的内容里既有固定的也有未固定的，Pin 和 Unpin 都不显示：因为 ComfyUI 的命令会把其中一部分取消固定，同时把另一部分固定。
- 只有节点和组会被取消固定。其他选中的项目，例如转接点（reroute），不受影响。
- ComfyUI 自带的菜单保持不变：节点的右键菜单中有 **Pin** / **Unpin**，组的右键菜单中有 **Edit Group** → **Pin** / **Unpin**。在 Nodes 2.0 下，较新的 ComfyUI 版本在组的右键菜单中不显示 Unpin：这时工具箱按钮就是最直接的方式。

## 开启或关闭 {#turning-it-on-or-off}

*Settings > NexusTools > Canvas > Pin / Unpin*：

- **Enabled**（默认）：显示 Pin 和 Unpin 按钮。
- **Disabled**：NexusTools 不显示 Pin 或 Unpin 按钮。已经固定的项目保持固定；要取消固定，请使用 ComfyUI 自带的菜单，或把这个设置改回 **Enabled**。

更改立即生效，无需重启 ComfyUI。
