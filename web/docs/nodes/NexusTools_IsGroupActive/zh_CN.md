# Is Group Active - NexusTools {#is-group-active-nexustools}

检查你选择的组是否处于开启状态，并把结果 `status`（一个 BOOLEAN：TRUE 或 FALSE）发送给任何接受 BOOLEAN 的节点。

用它可以让工作流的某一部分取决于某个组：开启或关闭这个组，加入队列，读取 `status` 的节点就会随之变化。

这个节点只**读取**组的状态。它从不静音、绕过或激活任何组或节点，也从不把节点移入或移出组。在节点上点击某个组，只是选择它要**观察**哪个组。要开启或关闭一个组，请使用 ComfyUI 自带的命令（组的菜单，或作用于组内节点的静音 / 绕过快捷键）；节点随后会报告新的状态。

## 激活 {#active}

只要组内至少有一个节点既没有被静音（**Never**），也没有被绕过（**Bypass**），这个组就是**激活**的。节点的中心落在组内，就算作在组内，这和 ComfyUI 自己的规则相同。Is Group Active 节点从不把自己算进去。

| 组内节点 | 组 |
| --- | --- |
| 全部 Always | 激活 |
| 全部 Never | 未激活 |
| 全部 Bypass | 未激活 |
| Always + Never，或 Always + Bypass | 激活 |
| 没有节点（空组） | 未激活 |

**所有**被观察的组都激活时，`status` 为 TRUE；只要有一个没有激活，就为 FALSE。这个值在工作流加入队列时读取：修改某个组的模式，再次加入队列，`status` 就会跟着变。空组只是未激活，从不报错。

## 组按钮 {#the-group-buttons}

![Is Group Active 列出两个组，都未激活，Selection status 为 FALSE](asset/help/nodes/nexustools_is_group_active_01_main.webp)

每个按钮对应一个组。按钮上显示组的标题；组被**观察**时，按钮带勾选框和轮廓线；还显示组当前的状态（**active** / **inactive**）。按钮的颜色只是装饰（见[外观](#appearance)），从不表示状态。

按钮下方的那一行 **Selection status → TRUE** 或 **FALSE**，就是你此刻加入队列时 `status` 会发送的值，已经计入 Inverse。开启 Inverse 时，这一行末尾会显示 **(Inverse)**。

节点按组的内部 id 跟踪组，而不是按标题。重命名组或修改它的颜色后，它仍然被观察；两个标题相同的组是两个独立的按钮；被删除的组只是从节点上消失。

只列出节点所在的图中的组：主工作流，或包含该节点的子图。其他工作流标签页中的组从不读取。

## 设置 {#settings}

点击节点的 **⚙** 打开设置面板。各控件的生效方式有两种：

- **Groups**（All / Pick）和 Pick 的勾选框**立即生效**：节点的列表马上改变，不需要 Save，关闭面板后也保留。
- **Selection**、**Inverse**、**Color mode** 和 **Custom color** 要等 **Save** 才生效。在此之前，节点和下一次运行都沿用已保存的值；关闭面板（×、Escape）会放弃这些改动。面板打开期间，颜色会在节点的按钮上预览。

**Save as default** 先保存节点，再把 Groups、Selection、Inverse、Color mode 和 Custom color 设为每个新 Is Group Active 节点的初始值。选中或观察的组从不作为默认值：它们只属于某一个工作流。**Reset** 显示你保存的默认值，**Factory reset** 显示出厂值，都只涉及 Selection、Inverse 和颜色（Groups 保持不变）；按 Save 才会保留。

### 组 {#groups}

- **All**（出厂设置）：列出工作流中的每个组；新建的组会出现，删除的组会消失。
- **Pick**：只列出面板中勾选的组。一个都不勾选时，节点不列出任何组，`status` 为 FALSE。

### 选择方式 {#selection}

- **Free**：可以观察任意数量的组。只有它们**全部**激活时，`status` 才为 TRUE。
- **Only one at a time**（出厂设置）：最多观察一个组。点击另一个组，观察就转到那个组；点击正在观察的组，则一个都不观察。
- **Always keep one on**：只要节点列出了组，就始终正好观察一个。点击正在观察的组，它仍保持被观察；它被删除时，改为观察列表中的第一个组。

### 输出 {#output}

**Inverse** 在合并所有被观察的组之后把结果反过来：全部激活得到 FALSE，否则得到 TRUE。没有观察任何组时（没选组，或选中的组已被删除），无论是否开启 Inverse，`status` **始终为 FALSE**。

### 外观 {#appearance}

- **Color mode**：
  - **NexusTools**：每个按钮使用 **NexusTools Default Color**（Settings › NexusTools），并跟随它变化。
  - **Group colors**：每个按钮使用所在组的 ComfyUI 颜色，并实时跟随。
  - **Custom**：每个按钮使用 **Custom color**。
- **Custom color**：Custom 模式使用的颜色。选取颜色时，Color mode 会自动切换为 Custom。

没有保存默认值的新节点，以及 **Factory reset**，都使用 NexusTools 这个 Color mode，并以当前的 NexusTools Default Color 作为 Custom color。无论颜色深浅，文字都清晰可读，被观察的组也始终带轮廓线。

![Is Group Active 的设置面板：Groups、Selection、Output 和 Appearance](asset/help/nodes/nexustools_is_group_active_02_settings.webp)

## 旧工作流 {#older-workflows}

节点自己设置内部的 `active` 值，没有对应的插槽。用旧版本创建的工作流可能仍有一条连到 `active` 的连线。这条连线会保留，并且优先于组的状态；打开工作流时会有警告说明这一点。删除这条连线，节点就会重新读取组的状态。Is Active Group Switch 也是如此。
