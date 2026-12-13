# Pin {#pin}

固定（Pin）会把节点或组锁在原位，误点或误拖都无法移动它或改变它的大小。NexusTools 在 ComfyUI 自带的选择工具箱（选中内容上方出现的小工具栏）中加了一个 **Pin** 按钮，点一下就能固定选中的节点和组。对组来说，省下的步骤最多：

- **不用 NexusTools 时**：右键点击组 → **Edit Group** → **Pin**。
- **用 NexusTools 时**：选中组 → 在选择工具箱中点击 **Pin**。

NexusTools 自己并不固定任何东西：这个按钮执行的是 ComfyUI 自带的 **Pin/Unpin Selected Items** 命令，所以结果与 ComfyUI 本身的固定完全一样。它适用于所有节点和组，无论是不是 NexusTools 的。

![选择工具箱，Pin 按钮位于右起第二个](asset/help/nodes/nexustools_pin_01_main.webp)

## 使用方法 {#how-to-use-it}

1. 选中一个或多个尚未固定的组或节点。
2. 在选择工具箱中点击 **Pin**（图钉图标）。

之后这个按钮会变成 [Unpin](#doc/guides/unpin)，用同样的方式取消固定。

## 会有什么变化 {#what-changes}

固定后的组不能移动，也不能调整大小。

固定后的节点：

- 不能移动、不能调整大小，也不能折叠；
- 标题旁显示一个图钉标记；
- 所在的组被移动时，它留在原处；
- 照常工作：它的输入、组件和输出都不变。

固定状态保存在工作流中：再次打开工作流时，固定的项目仍然是固定的。

## 何时使用 {#when-to-use-it}

- 一键把组锁在原位，不用打开它的右键菜单。
- 防止 Mixer 或 Speaker Diarization 这类大节点被一次没点中组件的点击拖走。
- 分享做好的工作流之前，锁定它的布局。
- 移动一个组，但不移动组内的某些节点：先固定这些节点。

## 限制 {#limits}

- 只有在选中的节点和组都没有固定时，才显示这个按钮。如果选中的内容里既有固定的也有未固定的，Pin 和 Unpin 都不显示：因为 ComfyUI 的命令会把其中一部分固定，同时把另一部分取消固定。
- 只有节点和组会被固定。其他选中的项目，例如转接点（reroute），不受影响。
- ComfyUI 自带的菜单保持不变：节点的右键菜单中有 **Pin** / **Unpin**，组的右键菜单中有 **Edit Group** → **Pin** / **Unpin**。在 Nodes 2.0 下，较新的 ComfyUI 版本在组的右键菜单中不显示 Pin：这时工具箱按钮就是最直接的方式。

## 开启或关闭 {#turning-it-on-or-off}

*Settings > NexusTools > Canvas > Pin / Unpin*：

- **Enabled**（默认）：显示 Pin 和 Unpin 按钮。
- **Disabled**：NexusTools 不显示 Pin 或 Unpin 按钮。已经固定的项目保持固定，ComfyUI 自带的菜单照常可用。

更改立即生效，无需重启 ComfyUI。
