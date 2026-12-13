# NexusTools - Setup & Model Manager: the window (Windows PowerShell 5.1, WPF).
#
# Started by NexusTools-Setup.bat, which finds the ComfyUI installation and its Python and passes them in NT_COMFY, NT_PY,
# NT_KIND and NT_BASE. Every check and change is made by NexusTools-Setup.py (the engine), run with that Python as a
# hidden child process, one command at a time. The window only shows what the engine reports and asks for confirmation
# before the engine changes anything.
#
# The engine writes one JSON object per line ({"t": "log" | "stage" | "progress" | "critical" | "result"}). Its output is
# read asynchronously and handled by a timer on the window's thread, so the window never waits for it.
#
# NEXUSTOOLS_SETUP_TEST_HOOK (development only): a script dot-sourced before the window opens, to run the window with
# fixture data. It is never set by the launcher.
Set-StrictMode -Off
$ErrorActionPreference = 'Continue'
Add-Type -AssemblyName PresentationFramework, PresentationCore, WindowsBase, System.Windows.Forms

$Comfy = $env:NT_COMFY; $Py = $env:NT_PY; $Kind = $env:NT_KIND; $Base = $env:NT_BASE
$Engine = Join-Path $PSScriptRoot 'NexusTools-Setup.py'
$Title = 'NexusTools ' + [char]0x2014 + ' Setup & Model Manager'
if (-not ($Comfy -and $Py -and $Base) -and -not $env:NEXUSTOOLS_SETUP_TEST_HOOK) {
    [Windows.MessageBox]::Show("Start NexusTools-Setup.bat (in this folder) instead: it finds the ComfyUI installation and its Python first.", $Title, 'OK', 'Information') | Out-Null
    exit 1
}
$BackupRoot = Join-Path $Base 'backup\NexusTools'
$State = Join-Path $env:TEMP ('nexustools-setup-' + [guid]::NewGuid().ToString('N').Substring(0, 12))
New-Item -ItemType Directory -Path $State -Force | Out-Null
$Inv = [Globalization.CultureInfo]::InvariantCulture
$Utf8 = New-Object Text.UTF8Encoding $false

# ---------------------------------------------------------------------------
# Look: one resource dictionary for the window and its dialogs
# ---------------------------------------------------------------------------
$ResourcesXaml = @'
<ResourceDictionary xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation" xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">
  <SolidColorBrush x:Key="Bg" Color="#0E1925"/>
  <SolidColorBrush x:Key="Rail" Color="#112030"/>
  <SolidColorBrush x:Key="Surface" Color="#172838"/>
  <SolidColorBrush x:Key="Line" Color="#2B3D4D"/>
  <SolidColorBrush x:Key="Accent" Color="#0098FD"/>
  <SolidColorBrush x:Key="Text" Color="#EDF5FF"/>
  <SolidColorBrush x:Key="Muted" Color="#91A5B9"/>
  <SolidColorBrush x:Key="Ok" Color="#53C99B"/>
  <SolidColorBrush x:Key="Warn" Color="#F1C453"/>
  <SolidColorBrush x:Key="Err" Color="#F47979"/>
  <Style x:Key="FocusRing">
    <Setter Property="Control.Template">
      <Setter.Value>
        <ControlTemplate><Border Margin="-3" CornerRadius="10" BorderBrush="#0098FD" BorderThickness="2"/></ControlTemplate>
      </Setter.Value>
    </Setter>
  </Style>
  <Style x:Key="Btn" TargetType="Button">
    <Setter Property="Foreground" Value="#EDF5FF"/>
    <Setter Property="Background" Value="#172838"/>
    <Setter Property="BorderBrush" Value="#2B3D4D"/>
    <Setter Property="Padding" Value="16,8"/>
    <Setter Property="Margin" Value="0"/>
    <Setter Property="Cursor" Value="Hand"/>
    <Setter Property="FocusVisualStyle" Value="{StaticResource FocusRing}"/>
    <Setter Property="Template">
      <Setter.Value>
        <ControlTemplate TargetType="Button">
          <Grid>
            <Border Background="{TemplateBinding Background}" BorderBrush="{TemplateBinding BorderBrush}" BorderThickness="1" CornerRadius="8"/>
            <Border x:Name="Hover" Background="#FFFFFF" Opacity="0" CornerRadius="8"/>
            <ContentPresenter Margin="{TemplateBinding Padding}" HorizontalAlignment="Center" VerticalAlignment="Center" RecognizesAccessKey="True"/>
          </Grid>
          <ControlTemplate.Triggers>
            <Trigger Property="IsMouseOver" Value="True">
              <Trigger.EnterActions><BeginStoryboard><Storyboard><DoubleAnimation Storyboard.TargetName="Hover" Storyboard.TargetProperty="Opacity" To="0.08" Duration="0:0:0.12"/></Storyboard></BeginStoryboard></Trigger.EnterActions>
              <Trigger.ExitActions><BeginStoryboard><Storyboard><DoubleAnimation Storyboard.TargetName="Hover" Storyboard.TargetProperty="Opacity" To="0" Duration="0:0:0.18"/></Storyboard></BeginStoryboard></Trigger.ExitActions>
            </Trigger>
            <Trigger Property="IsEnabled" Value="False"><Setter Property="Opacity" Value="0.38"/></Trigger>
          </ControlTemplate.Triggers>
        </ControlTemplate>
      </Setter.Value>
    </Setter>
  </Style>
  <Style x:Key="Primary" TargetType="Button" BasedOn="{StaticResource Btn}">
    <Setter Property="Background" Value="#0098FD"/>
    <Setter Property="BorderBrush" Value="#0098FD"/>
    <Setter Property="Foreground" Value="#FFFFFF"/>
    <Setter Property="FontWeight" Value="SemiBold"/>
  </Style>
  <Style x:Key="Danger" TargetType="Button" BasedOn="{StaticResource Btn}">
    <Setter Property="Background" Value="Transparent"/>
    <Setter Property="BorderBrush" Value="#F47979"/>
    <Setter Property="Foreground" Value="#F47979"/>
  </Style>
  <Style x:Key="Link" TargetType="Button" BasedOn="{StaticResource Btn}">
    <Setter Property="Background" Value="Transparent"/>
    <Setter Property="BorderBrush" Value="Transparent"/>
    <Setter Property="Foreground" Value="#0098FD"/>
    <Setter Property="Padding" Value="8,6"/>
  </Style>
  <Style x:Key="Nav" TargetType="RadioButton">
    <Setter Property="Foreground" Value="#91A5B9"/>
    <Setter Property="FontSize" Value="14"/>
    <Setter Property="Cursor" Value="Hand"/>
    <Setter Property="FocusVisualStyle" Value="{StaticResource FocusRing}"/>
    <Setter Property="Template">
      <Setter.Value>
        <ControlTemplate TargetType="RadioButton">
          <Grid Margin="12,2" Height="42" Background="Transparent">
            <Border x:Name="Bg" CornerRadius="8" Background="#0098FD" Opacity="0"/>
            <Border x:Name="Bar" Width="3" HorizontalAlignment="Left" Margin="0,11" CornerRadius="2" Background="#0098FD" Opacity="0"/>
            <ContentPresenter Margin="16,0,8,0" VerticalAlignment="Center" RecognizesAccessKey="True"/>
          </Grid>
          <ControlTemplate.Triggers>
            <Trigger Property="IsMouseOver" Value="True"><Setter TargetName="Bg" Property="Opacity" Value="0.07"/><Setter Property="Foreground" Value="#EDF5FF"/></Trigger>
            <Trigger Property="IsChecked" Value="True"><Setter TargetName="Bg" Property="Opacity" Value="0.15"/><Setter TargetName="Bar" Property="Opacity" Value="1"/><Setter Property="Foreground" Value="#EDF5FF"/></Trigger>
          </ControlTemplate.Triggers>
        </ControlTemplate>
      </Setter.Value>
    </Setter>
  </Style>
  <Style x:Key="Choice" TargetType="RadioButton">
    <Setter Property="Foreground" Value="#EDF5FF"/>
    <Setter Property="Cursor" Value="Hand"/>
    <Setter Property="Margin" Value="0,0,0,8"/>
    <Setter Property="FocusVisualStyle" Value="{StaticResource FocusRing}"/>
    <Setter Property="Template">
      <Setter.Value>
        <ControlTemplate TargetType="RadioButton">
          <Border x:Name="B" CornerRadius="8" BorderThickness="1.5" BorderBrush="#2B3D4D" Background="#172838" Padding="14,10">
            <ContentPresenter RecognizesAccessKey="True"/>
          </Border>
          <ControlTemplate.Triggers>
            <Trigger Property="IsMouseOver" Value="True"><Setter TargetName="B" Property="BorderBrush" Value="#3F6383"/></Trigger>
            <Trigger Property="IsChecked" Value="True"><Setter TargetName="B" Property="BorderBrush" Value="#0098FD"/></Trigger>
          </ControlTemplate.Triggers>
        </ControlTemplate>
      </Setter.Value>
    </Setter>
  </Style>
  <Style x:Key="Check" TargetType="CheckBox">
    <Setter Property="Cursor" Value="Hand"/>
    <Setter Property="VerticalAlignment" Value="Center"/>
    <Setter Property="FocusVisualStyle" Value="{StaticResource FocusRing}"/>
    <Setter Property="Template">
      <Setter.Value>
        <ControlTemplate TargetType="CheckBox">
          <Border x:Name="Box" Width="20" Height="20" CornerRadius="5" BorderThickness="1.5" BorderBrush="#5B7186" Background="Transparent">
            <Path x:Name="Tick" Data="M4,10 L8,14 L16,5" Stroke="#FFFFFF" StrokeThickness="2.2" StrokeEndLineCap="Round" StrokeStartLineCap="Round" Visibility="Collapsed"/>
          </Border>
          <ControlTemplate.Triggers>
            <Trigger Property="IsMouseOver" Value="True"><Setter TargetName="Box" Property="BorderBrush" Value="#0098FD"/></Trigger>
            <Trigger Property="IsChecked" Value="True"><Setter TargetName="Box" Property="Background" Value="#0098FD"/><Setter TargetName="Box" Property="BorderBrush" Value="#0098FD"/><Setter TargetName="Tick" Property="Visibility" Value="Visible"/></Trigger>
            <Trigger Property="IsEnabled" Value="False"><Setter Property="Opacity" Value="0.38"/></Trigger>
          </ControlTemplate.Triggers>
        </ControlTemplate>
      </Setter.Value>
    </Setter>
  </Style>
  <Style TargetType="ProgressBar">
    <Setter Property="Height" Value="6"/>
    <Setter Property="Foreground" Value="#0098FD"/>
    <Setter Property="Background" Value="#22384C"/>
    <Setter Property="Template">
      <Setter.Value>
        <ControlTemplate TargetType="ProgressBar">
          <Grid ClipToBounds="True">
            <Border x:Name="PART_Track" CornerRadius="3" Background="{TemplateBinding Background}"/>
            <Border x:Name="PART_Indicator" CornerRadius="3" Background="{TemplateBinding Foreground}" HorizontalAlignment="Left"/>
            <Border x:Name="Sweep" Width="120" CornerRadius="3" HorizontalAlignment="Left" Visibility="Collapsed" Background="{TemplateBinding Foreground}">
              <Border.RenderTransform><TranslateTransform x:Name="Slide" X="-120"/></Border.RenderTransform>
            </Border>
          </Grid>
          <ControlTemplate.Triggers>
            <Trigger Property="IsIndeterminate" Value="True">
              <Setter TargetName="PART_Indicator" Property="Visibility" Value="Collapsed"/>
              <Setter TargetName="Sweep" Property="Visibility" Value="Visible"/>
              <Trigger.EnterActions>
                <BeginStoryboard x:Name="Run"><Storyboard RepeatBehavior="Forever"><DoubleAnimation Storyboard.TargetName="Slide" Storyboard.TargetProperty="X" From="-120" To="1100" Duration="0:0:1.8"/></Storyboard></BeginStoryboard>
              </Trigger.EnterActions>
              <Trigger.ExitActions><StopStoryboard BeginStoryboardName="Run"/></Trigger.ExitActions>
            </Trigger>
          </ControlTemplate.Triggers>
        </ControlTemplate>
      </Setter.Value>
    </Setter>
  </Style>
  <Style TargetType="ScrollBar">
    <Setter Property="Width" Value="10"/>
    <Setter Property="Template">
      <Setter.Value>
        <ControlTemplate TargetType="ScrollBar">
          <Track x:Name="PART_Track" IsDirectionReversed="True">
            <Track.Thumb>
              <Thumb><Thumb.Template><ControlTemplate TargetType="Thumb"><Border CornerRadius="4" Margin="2" Background="#2B3D4D"/></ControlTemplate></Thumb.Template></Thumb>
            </Track.Thumb>
          </Track>
        </ControlTemplate>
      </Setter.Value>
    </Setter>
  </Style>
  <Style x:Key="Card" TargetType="Border">
    <Setter Property="Background" Value="#172838"/>
    <Setter Property="BorderBrush" Value="#2B3D4D"/>
    <Setter Property="BorderThickness" Value="1"/>
    <Setter Property="CornerRadius" Value="12"/>
    <Setter Property="Padding" Value="18,14"/>
    <Setter Property="Margin" Value="0,0,0,10"/>
  </Style>
  <Style x:Key="Log" TargetType="TextBox">
    <Setter Property="Background" Value="#0A131C"/>
    <Setter Property="Foreground" Value="#C9D6E3"/>
    <Setter Property="BorderBrush" Value="#2B3D4D"/>
    <Setter Property="Padding" Value="10"/>
    <Setter Property="FontFamily" Value="Consolas"/>
    <Setter Property="FontSize" Value="12"/>
    <Setter Property="IsReadOnly" Value="True"/>
    <Setter Property="TextWrapping" Value="Wrap"/>
    <Setter Property="VerticalScrollBarVisibility" Value="Auto"/>
    <Setter Property="HorizontalScrollBarVisibility" Value="Disabled"/>
  </Style>
</ResourceDictionary>
'@

$WindowXaml = @'
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation" xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Width="1060" Height="700" MinWidth="900" MinHeight="600" WindowStartupLocation="CenterScreen"
        Background="#0E1925" Foreground="#EDF5FF" FontFamily="Segoe UI" FontSize="13"
        UseLayoutRounding="True" SnapsToDevicePixels="True">
  <Grid x:Name="Root" Background="#0E1925">
    <Grid.ColumnDefinitions><ColumnDefinition Width="224"/><ColumnDefinition Width="*"/></Grid.ColumnDefinitions>
    <Border Background="{StaticResource Rail}" BorderBrush="{StaticResource Line}" BorderThickness="0,0,1,0">
      <DockPanel>
        <StackPanel DockPanel.Dock="Top" Margin="20,28,20,24" HorizontalAlignment="Center">
          <Image x:Name="Logo" Width="52" Height="52" HorizontalAlignment="Center"/>
          <TextBlock Text="NexusTools" FontSize="20" FontWeight="SemiBold" Margin="0,12,0,0" HorizontalAlignment="Center"/>
          <TextBlock Text="Setup &amp; Model Manager" Foreground="{StaticResource Muted}" HorizontalAlignment="Center"/>
        </StackPanel>
        <StackPanel DockPanel.Dock="Bottom" Margin="24,12,24,22">
          <Button x:Name="LogButton" Style="{StaticResource Btn}" Content="Show _log" ToolTip="Ctrl+L"/>
        </StackPanel>
        <StackPanel x:Name="Nav">
          <RadioButton x:Name="NavOverview" Tag="Overview" Style="{StaticResource Nav}" GroupName="nav" IsChecked="True">
            <StackPanel Orientation="Horizontal"><TextBlock FontFamily="Segoe MDL2 Assets" Text="&#xE80F;" Width="28" VerticalAlignment="Center"/><AccessText Text="_Overview"/></StackPanel>
          </RadioButton>
          <RadioButton x:Name="NavModels" Tag="Models" Style="{StaticResource Nav}" GroupName="nav">
            <StackPanel Orientation="Horizontal"><TextBlock FontFamily="Segoe MDL2 Assets" Text="&#xE8F1;" Width="28" VerticalAlignment="Center"/><AccessText Text="_Models"/></StackPanel>
          </RadioButton>
          <RadioButton x:Name="NavGPU" Tag="GPU" Style="{StaticResource Nav}" GroupName="nav">
            <StackPanel Orientation="Horizontal"><TextBlock FontFamily="Segoe MDL2 Assets" Text="&#xE7F4;" Width="28" VerticalAlignment="Center"/><AccessText Text="ONNX Runtime"/></StackPanel>
          </RadioButton>
          <RadioButton x:Name="NavPaths" Tag="Paths" Style="{StaticResource Nav}" GroupName="nav">
            <StackPanel Orientation="Horizontal"><TextBlock FontFamily="Segoe MDL2 Assets" Text="&#xE8B7;" Width="28" VerticalAlignment="Center"/><AccessText Text="_Paths"/></StackPanel>
          </RadioButton>
          <RadioButton x:Name="NavBackups" Tag="Backups" Style="{StaticResource Nav}" GroupName="nav">
            <StackPanel Orientation="Horizontal"><TextBlock FontFamily="Segoe MDL2 Assets" Text="&#xE81C;" Width="28" VerticalAlignment="Center"/><AccessText Text="_Backups"/></StackPanel>
          </RadioButton>
        </StackPanel>
      </DockPanel>
    </Border>
    <Grid Grid.Column="1">
      <Grid.RowDefinitions><RowDefinition Height="Auto"/><RowDefinition Height="*"/><RowDefinition Height="Auto"/><RowDefinition Height="Auto"/></Grid.RowDefinitions>
      <StackPanel Margin="36,28,36,14">
        <TextBlock x:Name="PageTitle" FontSize="24" FontWeight="SemiBold"/>
        <TextBlock x:Name="PageSub" Foreground="{StaticResource Muted}" Margin="0,4,0,0" TextWrapping="Wrap"/>
      </StackPanel>
      <Grid Grid.Row="1" Margin="36,0,30,10">
        <DockPanel x:Name="PageOverview">
          <StackPanel x:Name="OverviewActions" DockPanel.Dock="Bottom" Orientation="Horizontal" HorizontalAlignment="Right" Margin="0,10,6,0"/>
          <ScrollViewer VerticalScrollBarVisibility="Auto" Focusable="False"><StackPanel x:Name="OverviewBody" Margin="0,0,6,0"/></ScrollViewer>
        </DockPanel>
        <DockPanel x:Name="PageModels" Visibility="Collapsed">
          <DockPanel DockPanel.Dock="Bottom" Margin="0,10,6,0" LastChildFill="False">
            <StackPanel x:Name="ModelsLeft" DockPanel.Dock="Left" Orientation="Horizontal"/>
            <StackPanel x:Name="ModelsRight" DockPanel.Dock="Right" Orientation="Horizontal"/>
          </DockPanel>
          <TextBlock x:Name="ModelsHint" DockPanel.Dock="Bottom" Foreground="{StaticResource Muted}" Margin="2,8,0,0" TextWrapping="Wrap"/>
          <ScrollViewer VerticalScrollBarVisibility="Auto" Focusable="False"><StackPanel x:Name="ModelsBody" Margin="0,0,6,0"/></ScrollViewer>
        </DockPanel>
        <DockPanel x:Name="PageGPU" Visibility="Collapsed">
          <StackPanel x:Name="GpuActions" DockPanel.Dock="Bottom" Orientation="Horizontal" HorizontalAlignment="Right" Margin="0,10,6,0"/>
          <ScrollViewer VerticalScrollBarVisibility="Auto" Focusable="False"><StackPanel x:Name="GpuBody" Margin="0,0,6,0"/></ScrollViewer>
        </DockPanel>
        <DockPanel x:Name="PagePaths" Visibility="Collapsed">
          <StackPanel x:Name="PathsActions" DockPanel.Dock="Bottom" Orientation="Horizontal" HorizontalAlignment="Right" Margin="0,10,6,0"/>
          <ScrollViewer VerticalScrollBarVisibility="Auto" Focusable="False"><StackPanel x:Name="PathsBody" Margin="0,0,6,0"/></ScrollViewer>
        </DockPanel>
        <DockPanel x:Name="PageBackups" Visibility="Collapsed">
          <StackPanel x:Name="BackupsActions" DockPanel.Dock="Bottom" Orientation="Horizontal" HorizontalAlignment="Right" Margin="0,10,6,0"/>
          <ScrollViewer VerticalScrollBarVisibility="Auto" Focusable="False"><StackPanel x:Name="BackupsBody" Margin="0,0,6,0"/></ScrollViewer>
        </DockPanel>
      </Grid>
      <Border x:Name="ProgressPanel" Grid.Row="2" Style="{StaticResource Card}" Margin="36,0,36,14" Visibility="Collapsed" BorderBrush="#24506F">
        <Grid>
          <Grid.ColumnDefinitions><ColumnDefinition Width="*"/><ColumnDefinition Width="Auto"/></Grid.ColumnDefinitions>
          <StackPanel>
            <DockPanel>
              <TextBlock x:Name="OpElapsed" DockPanel.Dock="Right" Foreground="{StaticResource Muted}" Margin="12,0,0,0"/>
              <TextBlock x:Name="OpStage" FontWeight="SemiBold" FontSize="14" TextTrimming="CharacterEllipsis"/>
            </DockPanel>
            <TextBlock x:Name="OpFile" Foreground="{StaticResource Muted}" Margin="0,3,0,8" TextTrimming="CharacterEllipsis"/>
            <ProgressBar x:Name="CurBar" Maximum="100"/>
            <TextBlock x:Name="CurText" Foreground="{StaticResource Muted}" FontSize="12" Margin="0,4,0,8"/>
            <ProgressBar x:Name="AllBar" Maximum="100" Foreground="#53C99B"/>
            <TextBlock x:Name="AllText" Foreground="{StaticResource Muted}" FontSize="12" Margin="0,4,0,0"/>
            <TextBlock x:Name="CriticalNote" Foreground="{StaticResource Warn}" Margin="0,8,0,0" TextWrapping="Wrap" Visibility="Collapsed"
                       Text="Changing the Python environment: this step cannot be cancelled. Please keep this window open; it restores the previous state by itself if anything fails."/>
          </StackPanel>
          <Button x:Name="CancelButton" Grid.Column="1" Style="{StaticResource Danger}" Content="Cancel" VerticalAlignment="Top" Margin="18,0,0,0"/>
        </Grid>
      </Border>
      <Border Grid.Row="3" BorderBrush="{StaticResource Line}" BorderThickness="0,1,0,0" Padding="36,12">
        <DockPanel>
          <Button x:Name="CloseButton" DockPanel.Dock="Right" Style="{StaticResource Btn}" Content="_Close" MinWidth="96"/>
          <TextBlock x:Name="StatusText" Foreground="{StaticResource Muted}" VerticalAlignment="Center" TextTrimming="CharacterEllipsis" Margin="0,0,16,0"/>
        </DockPanel>
      </Border>
    </Grid>
  </Grid>
</Window>
'@

$app = [Windows.Application]::Current
if (-not $app) { $app = New-Object Windows.Application; $app.ShutdownMode = 'OnMainWindowClose' }
$app.Resources = [Windows.Markup.XamlReader]::Parse($ResourcesXaml)
$window = [Windows.Markup.XamlReader]::Parse($WindowXaml)
$window.Title = $Title
$ui = @{}
foreach ($n in 'Root', 'Logo', 'LogButton', 'NavOverview', 'NavModels', 'NavGPU', 'NavPaths', 'NavBackups', 'PageTitle', 'PageSub',
    'PageOverview', 'PageModels', 'PageGPU', 'PagePaths', 'PageBackups', 'OverviewBody', 'OverviewActions', 'ModelsBody', 'ModelsLeft',
    'ModelsRight', 'ModelsHint', 'GpuBody', 'GpuActions', 'PathsBody', 'PathsActions', 'BackupsBody', 'BackupsActions', 'ProgressPanel',
    'OpStage', 'OpElapsed', 'OpFile', 'CurBar', 'CurText', 'AllBar', 'AllText', 'CriticalNote', 'CancelButton', 'CloseButton', 'StatusText') {
    $ui[$n] = $window.FindName($n)
}
function Get-Brush([string]$name) { $app.Resources[$name] }

# Dark title bar (Windows 10 1809 or later; ignored elsewhere).
try {
    Add-Type -Namespace NexusTools -Name Dwm -MemberDefinition '[DllImport("dwmapi.dll")] public static extern int DwmSetWindowAttribute(System.IntPtr hwnd, int attr, ref int value, int size);' -ErrorAction Stop
} catch { }
function Set-DarkTitle($w) {
    $w.Add_SourceInitialized({
        param($s, $e)
        try {
            $h = (New-Object Windows.Interop.WindowInteropHelper $s).Handle; $one = 1
            if ([NexusTools.Dwm]::DwmSetWindowAttribute($h, 20, [ref]$one, 4) -ne 0) { [NexusTools.Dwm]::DwmSetWindowAttribute($h, 19, [ref]$one, 4) | Out-Null }
        } catch { }
    })
}
Set-DarkTitle $window

# The NexusCat logo, drawn from assets\nexustools_cat-128x128.svg as it is (WPF does not display SVG files).
function Get-Logo {
    $svg = New-Object Xml.XmlDocument
    $svg.Load((Join-Path $PSScriptRoot 'assets\nexustools_cat-128x128.svg'))
    $group = New-Object Windows.Media.DrawingGroup
    $box = New-Object Windows.Media.RectangleGeometry (New-Object Windows.Rect 0, 0, 128, 128)
    $group.Children.Add((New-Object Windows.Media.GeometryDrawing $null, $null, $box))  # keeps the 128 x 128 view box
    foreach ($n in $svg.DocumentElement.ChildNodes) {
        if ($n.NodeType -ne 'Element') { continue }
        $fill = if ($n.GetAttribute('fill')) { (New-Object Windows.Media.BrushConverter).ConvertFromString($n.GetAttribute('fill')) } else { [Windows.Media.Brushes]::Black }
        $geo = switch ($n.LocalName) {
            'path' { [Windows.Media.Geometry]::Parse('F1 ' + $n.GetAttribute('d')) }  # SVG fills with the nonzero rule (F1)
            'circle' { New-Object Windows.Media.EllipseGeometry (New-Object Windows.Point ([double]$n.GetAttribute('cx')), ([double]$n.GetAttribute('cy'))), ([double]$n.GetAttribute('r')), ([double]$n.GetAttribute('r')) }
            default { $null }
        }
        if ($geo) { $group.Children.Add((New-Object Windows.Media.GeometryDrawing $fill, $null, $geo)) }
    }
    $img = New-Object Windows.Media.DrawingImage $group
    $img.Freeze()
    $img
}
try {
    $logo = Get-Logo
    $ui.Logo.Source = $logo
    $icon = New-Object Windows.Media.Imaging.RenderTargetBitmap 64, 64, 96, 96, ([Windows.Media.PixelFormats]::Pbgra32)
    $dv = New-Object Windows.Media.DrawingVisual
    $dc = $dv.RenderOpen(); $dc.DrawImage($logo, (New-Object Windows.Rect 0, 0, 64, 64)); $dc.Close()
    $icon.Render($dv)
    $window.Icon = [Windows.Media.Imaging.BitmapFrame]::Create($icon)
} catch { }

# ---------------------------------------------------------------------------
# Small helpers
# ---------------------------------------------------------------------------
function Format-Size($n) {
    $n = [double]$n
    if ($n -ge 1e9) { return [string]::Format($Inv, '{0:0.00} GB', $n / 1e9) }
    if ($n -ge 1e5) { return [string]::Format($Inv, '{0:0.0} MB', $n / 1e6) }
    if ($n -gt 0) { return [string]::Format($Inv, '{0:0} KB', [math]::Max(1, $n / 1e3)) }
    '0 KB'
}
function New-Text([string]$Text, [double]$Size = 13, [string]$Brush = 'Text', [string]$Weight = 'Normal', [switch]$Wrap, [switch]$Trim, $Margin = $null, [string]$Full = '') {
    $t = New-Object Windows.Controls.TextBlock
    $t.Text = $Text; $t.FontSize = $Size; $t.Foreground = Get-Brush $Brush; $t.FontWeight = $Weight
    if ($Wrap) { $t.TextWrapping = 'Wrap' }
    if ($Trim) { $t.TextTrimming = 'CharacterEllipsis'; $tip = $(if ($Full) { $Full } else { $Text }); if ($tip) { $t.ToolTip = $tip; [Windows.Controls.ToolTipService]::SetShowDuration($t, 60000) } }  # complete text or paths
    if ($null -ne $Margin) { $t.Margin = $Margin }
    $t
}
function New-Card($Child, [string]$Accent = '') {
    $b = New-Object Windows.Controls.Border
    $b.Style = $app.Resources['Card']
    if ($Accent) { $b.BorderBrush = Get-Brush $Accent }
    $b.Child = $Child
    $b
}
function New-Stack([string]$Orientation = 'Vertical') { $s = New-Object Windows.Controls.StackPanel; $s.Orientation = $Orientation; $s }
function New-Pill([string]$Text, [string]$Brush) {
    $c = (Get-Brush $Brush).Color
    $b = New-Object Windows.Controls.Border
    $b.CornerRadius = 11; $b.Padding = '10,3'; $b.VerticalAlignment = 'Center'; $b.HorizontalAlignment = 'Right'
    $b.Background = New-Object Windows.Media.SolidColorBrush ([Windows.Media.Color]::FromArgb(0x2E, $c.R, $c.G, $c.B))
    $b.Child = New-Text $Text 12 $Brush 'SemiBold'
    $b
}
function New-Dot([string]$Brush) {
    $e = New-Object Windows.Shapes.Ellipse
    $e.Width = 9; $e.Height = 9; $e.Fill = Get-Brush $Brush; $e.Margin = '0,0,9,0'; $e.VerticalAlignment = 'Center'
    $e
}
function New-Button([string]$Text, [string]$Style = 'Btn', [scriptblock]$OnClick, $Tag = $null, [switch]$Action) {
    $b = New-Object Windows.Controls.Button
    $b.Content = $Text; $b.Style = $app.Resources[$Style]; $b.Margin = '8,0,0,0'; $b.Tag = $Tag
    if ($OnClick) { $b.Add_Click($OnClick) }
    if ($Action) { $script:ActionButtons.Add($b) | Out-Null; $b.IsEnabled = -not $script:Op }
    $b
}
function New-KeyValue($rows) {
    $g = New-Object Windows.Controls.Grid
    $g.ColumnDefinitions.Add((New-Object Windows.Controls.ColumnDefinition -Property @{ Width = [Windows.GridLength]::new(210) }))
    $g.ColumnDefinitions.Add((New-Object Windows.Controls.ColumnDefinition))
    $i = 0
    foreach ($r in $rows) {
        $g.RowDefinitions.Add((New-Object Windows.Controls.RowDefinition -Property @{ Height = [Windows.GridLength]::Auto }))
        $k = New-Text $r[0] 13 'Muted' -Margin '0,5,12,5'
        $v = New-Text $r[1] 13 $(if ($r.Count -gt 2 -and $r[2]) { $r[2] } else { 'Text' }) -Wrap -Margin '0,5,0,5'
        [Windows.Controls.Grid]::SetRow($k, $i); [Windows.Controls.Grid]::SetRow($v, $i); [Windows.Controls.Grid]::SetColumn($v, 1)
        $g.Children.Add($k) | Out-Null; $g.Children.Add($v) | Out-Null
        $i++
    }
    $g
}
function Get-List($x) { ,@($x | Where-Object { $null -ne $_ }) }  # engine lists; a JSON null is an empty list
function Set-Status([string]$Text, [string]$Brush = 'Muted') { $ui.StatusText.Text = $Text; $ui.StatusText.Foreground = Get-Brush $Brush; $ui.StatusText.ToolTip = $Text }
function Set-Bar($bar, $value) {
    $bar.IsIndeterminate = $false
    $anim = New-Object Windows.Media.Animation.DoubleAnimation ([double]$value), ([Windows.Duration][TimeSpan]::FromMilliseconds(250))
    $bar.BeginAnimation([Windows.Controls.Primitives.RangeBase]::ValueProperty, $anim)
}
function Get-StatusBrush([string]$s) { switch ($s) { 'Installed' { 'Ok' } 'Incomplete' { 'Warn' } 'Invalid' { 'Err' } default { 'Muted' } } }

# ---------------------------------------------------------------------------
# Log window
# ---------------------------------------------------------------------------
$script:LogText = New-Object Text.StringBuilder
$script:LogWindow = $null
function Add-Log([string]$Level, [string]$Text) {
    $line = '[' + [DateTime]::Now.ToString('HH:mm:ss') + '] ' + $(if ($Level -and $Level -ne 'info') { $Level.ToUpper() + ': ' } else { '' }) + $Text + "`r`n"
    $script:LogText.Append($line) | Out-Null
    if ($script:LogWindow) { $script:LogBox.AppendText($line); $script:LogBox.ScrollToEnd() }
}
function Show-Log {
    if (-not $script:LogWindow) {
        $w = [Windows.Markup.XamlReader]::Parse(@'
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation" xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Width="820" Height="520" MinWidth="500" MinHeight="300" Background="#0E1925" Foreground="#EDF5FF" FontFamily="Segoe UI" FontSize="13" UseLayoutRounding="True">
  <DockPanel Margin="18">
    <DockPanel DockPanel.Dock="Bottom" Margin="0,12,0,0" LastChildFill="False">
      <Button x:Name="LogClose" DockPanel.Dock="Right" Style="{StaticResource Btn}" Content="Close" IsCancel="True" Margin="8,0,0,0"/>
      <Button x:Name="LogCopy" DockPanel.Dock="Right" Style="{StaticResource Primary}" Content="_Copy all"/>
      <TextBlock DockPanel.Dock="Left" Foreground="{StaticResource Muted}" VerticalAlignment="Center" Text="Everything the engine reported in this session."/>
    </DockPanel>
    <TextBox x:Name="LogBox" Style="{StaticResource Log}"/>
  </DockPanel>
</Window>
'@)
        $w.Title = 'NexusTools ' + [char]0x2014 + ' Log'
        $w.Owner = $window
        $w.Icon = $window.Icon
        Set-DarkTitle $w
        $script:LogBox = $w.FindName('LogBox')
        $script:LogBox.Text = $script:LogText.ToString()
        $w.FindName('LogCopy').Add_Click({ [Windows.Clipboard]::SetText($script:LogText.ToString()); Set-Status 'Log copied to the clipboard.' 'Ok' })
        $w.FindName('LogClose').Add_Click({ $script:LogWindow.Hide() })
        $w.Add_Closing({ param($s, $e) if (-not $script:Closing) { $e.Cancel = $true; $s.Hide() } })
        $script:LogWindow = $w
    }
    $script:LogWindow.Show(); $script:LogWindow.Activate() | Out-Null
    $script:LogBox.ScrollToEnd()
}

# ---------------------------------------------------------------------------
# Dialogs (confirmation before any change)
# ---------------------------------------------------------------------------
function New-DialogWindow {
    param([string]$Heading, [string]$Message, [string]$Details = '', [string]$Ok = 'OK', [string]$Cancel = '', [string]$OkStyle = 'Primary',
        [string[]]$Choices = @(), [scriptblock]$OnChoice = $null, [string]$Note = '', [string]$NoteBrush = 'Warn', [bool[]]$Enabled = @())
    $w = [Windows.Markup.XamlReader]::Parse(@'
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation" xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Width="620" SizeToContent="Height" MaxHeight="760" ResizeMode="NoResize" WindowStartupLocation="CenterOwner" ShowInTaskbar="False"
        Background="#0E1925" Foreground="#EDF5FF" FontFamily="Segoe UI" FontSize="13" UseLayoutRounding="True">
  <StackPanel Margin="26,22,26,22">
    <TextBlock x:Name="Heading" FontSize="18" FontWeight="SemiBold" TextWrapping="Wrap"/>
    <TextBlock x:Name="Message" Margin="0,10,0,0" TextWrapping="Wrap" Foreground="#C9D6E3" LineHeight="20"/>
    <StackPanel x:Name="Choices" Margin="0,14,0,0"/>
    <TextBox x:Name="Details" Style="{StaticResource Log}" Margin="0,12,0,0" MaxHeight="280"/>
    <TextBlock x:Name="Note" Margin="0,12,0,0" TextWrapping="Wrap"/>
    <StackPanel Orientation="Horizontal" HorizontalAlignment="Right" Margin="0,20,0,0">
      <Button x:Name="CancelBtn" Style="{StaticResource Btn}" IsCancel="True" MinWidth="96"/>
      <Button x:Name="OkBtn" IsDefault="True" MinWidth="110" Margin="10,0,0,0"/>
    </StackPanel>
  </StackPanel>
</Window>
'@)
    $w.Title = $Heading; $w.Icon = $window.Icon
    if ($window.IsLoaded) { $w.Owner = $window }
    Set-DarkTitle $w
    $w.FindName('Heading').Text = $Heading
    $w.FindName('Message').Text = $Message
    $det = $w.FindName('Details')
    $det.Text = $Details
    if (-not $Details -and -not $OnChoice) { $det.Visibility = 'Collapsed' }
    $n = $w.FindName('Note'); $n.Text = $Note; $n.Foreground = Get-Brush $NoteBrush
    if (-not $Note) { $n.Visibility = 'Collapsed' }
    $okb = $w.FindName('OkBtn'); $okb.Content = $Ok; $okb.Style = $app.Resources[$OkStyle]
    $cb = $w.FindName('CancelBtn')
    if ($Cancel) { $cb.Content = $Cancel } else { $cb.Visibility = 'Collapsed'; $okb.IsCancel = $true }
    $first = [Math]::Max(0, [Array]::IndexOf([bool[]]$Enabled, $true))  # a disabled choice (not possible here) is shown, never selected
    if (-not $Enabled.Count) { $first = 0 }
    $w.Tag = @{ ok = $false; choice = $first }
    $okb.Add_Click({ param($s, $e) $d = [Windows.Window]::GetWindow($s); $d.Tag.ok = $true; $d.Close() })
    $panel = $w.FindName('Choices')
    if (-not $Choices) { $panel.Visibility = 'Collapsed' }
    $i = 0
    foreach ($c in $Choices) {
        $r = New-Object Windows.Controls.RadioButton
        $r.Style = $app.Resources['Choice']; $r.GroupName = 'choice'; $r.Tag = $i; $r.IsChecked = ($i -eq $first)
        if ($i -lt $Enabled.Count -and -not $Enabled[$i]) { $r.IsEnabled = $false; $r.Opacity = 0.55 }
        $r.Content = New-Text $c 13 'Text' -Wrap
        $r.Add_Checked({ param($s, $e)
                $d = [Windows.Window]::GetWindow($s); $d.Tag.choice = $s.Tag
                if ($d.Tag.onChoice) { $d.FindName('Details').Text = (& $d.Tag.onChoice $s.Tag) }
            })
        $panel.Children.Add($r) | Out-Null
        $i++
    }
    $w.Tag.onChoice = $OnChoice
    if ($OnChoice) { $det.Text = & $OnChoice $first }
    $w
}
function Show-Dialog {
    param([string]$Heading, [string]$Message, [string]$Details = '', [string]$Ok = 'OK', [string]$Cancel = '', [string]$OkStyle = 'Primary',
        [string[]]$Choices = @(), [scriptblock]$OnChoice = $null, [string]$Note = '', [string]$NoteBrush = 'Warn', [bool[]]$Enabled = @())
    $w = New-DialogWindow @PSBoundParameters
    $w.ShowDialog() | Out-Null
    [pscustomobject]$w.Tag
}

# ---------------------------------------------------------------------------
# The engine: one command at a time, as a hidden child process read without blocking the window
# ---------------------------------------------------------------------------
$script:Op = $null
$script:ReqN = 0
$script:ActionButtons = New-Object Collections.ArrayList
$script:CloseWhenDone = $false
$script:Closing = $false
$script:D = @{}  # the latest data of each kind, from the engine (install, folders, models, gpu, manager, backups)

function ConvertTo-Arg([string]$a) {
    # The quoting of CommandLineToArgvW / the C runtime, which Python reads.
    if ($a -and $a -notmatch '[\s"]') { return $a }
    $sb = New-Object Text.StringBuilder; $n = 0
    foreach ($ch in $a.ToCharArray()) {
        if ($ch -eq '\') { $n++; continue }
        if ($ch -eq '"') { $sb.Append('\' * (2 * $n + 1)).Append('"') | Out-Null } else { $sb.Append('\' * $n).Append($ch) | Out-Null }
        $n = 0
    }
    '"' + $sb.ToString() + ('\' * (2 * $n)) + '"'
}
function Get-BackendCommand([string]$Command, [string]$RequestFile) {
    @{ File = $Py; Args = @('-I', '-B', $Engine, $Command, $Comfy, $BackupRoot, $State, $RequestFile) }
}
function Set-Busy([bool]$busy) {
    foreach ($b in $script:ActionButtons) { $b.IsEnabled = -not $busy }
    Update-ModelActions
}
# CancelMode: kill (read-only commands: stopped at once), cooperative (asked to stop at the next safe point), none.
function Start-Op {
    param([string]$Command, $Request = @{}, [string]$Label, [scriptblock]$OnDone, [string]$CancelMode = 'kill')
    if ($script:Op) { Set-Status 'Another operation is running: wait for it to finish.' 'Warn'; return $false }
    $script:ReqN++
    $req = Join-Path $State ('request-' + $script:ReqN + '.json')
    [IO.File]::WriteAllText($req, (ConvertTo-Json -InputObject $Request -Depth 8 -Compress), $Utf8)
    Remove-Item -LiteralPath (Join-Path $State 'cancel') -ErrorAction SilentlyContinue
    $bc = Get-BackendCommand $Command $req
    $psi = New-Object Diagnostics.ProcessStartInfo
    $psi.FileName = $bc.File
    $psi.Arguments = ($bc.Args | ForEach-Object { ConvertTo-Arg $_ }) -join ' '
    $psi.UseShellExecute = $false; $psi.CreateNoWindow = $true; $psi.WorkingDirectory = $State
    $psi.RedirectStandardOutput = $true; $psi.RedirectStandardError = $true; $psi.RedirectStandardInput = $true
    $psi.StandardOutputEncoding = $Utf8; $psi.StandardErrorEncoding = $Utf8
    $psi.EnvironmentVariables['PYTHONIOENCODING'] = 'utf-8'
    Add-Log 'info' ('--- ' + $Label + ' (' + $Command + ')')
    try { $p = [Diagnostics.Process]::Start($psi) } catch {
        Add-Log 'error' ('The engine could not be started: ' + $_.Exception.Message)
        Set-Status ('The engine could not be started: ' + $_.Exception.Message) 'Err'
        & $OnDone ([pscustomobject]@{ ok = $false; error = $_.Exception.Message; data = $null })
        return $false
    }
    $p.StandardInput.Close()
    $script:Op = [pscustomobject]@{ Proc = $p; Command = $Command; Label = $Label; OnDone = $OnDone; CancelMode = $CancelMode
        Out = $p.StandardOutput.ReadLineAsync(); Err = $p.StandardError.ReadLineAsync(); OutDone = $false; ErrDone = $false
        Result = $null; Critical = $false; Start = [DateTime]::Now; CancelAt = $null; LastErr = ''; Malformed = 0
    }
    $ui.OpStage.Text = $Label; $ui.OpFile.Text = 'Starting the engine...'; $ui.CurText.Text = ''; $ui.AllText.Text = ''
    foreach ($bar in $ui.CurBar, $ui.AllBar) { $bar.BeginAnimation([Windows.Controls.Primitives.RangeBase]::ValueProperty, $null); $bar.Value = 0; $bar.IsIndeterminate = $true }
    $ui.CriticalNote.Visibility = 'Collapsed'
    $ui.CancelButton.IsEnabled = ($CancelMode -ne 'none'); $ui.CancelButton.Content = 'Cancel'
    $ui.ProgressPanel.Visibility = 'Visible'
    Set-Status ($Label + '...')
    Set-Busy $true
    $true
}
function Receive-Line([string]$line) {
    $op = $script:Op
    $o = $null
    if ($line.StartsWith('{"t"')) {
        try { $o = ConvertFrom-Json $line } catch { $op.Malformed++ }
    }
    if (-not $o) { Add-Log 'info' $line; return }  # pip's output during a repair, or a malformed line: kept as text
    switch ($o.t) {
        'log' { Add-Log $o.level $o.text; if ($o.level -eq 'error') { $op.LastErr = $o.text } }
        'stage' {
            $ui.OpStage.Text = $o.text; $ui.OpFile.Text = ''; $ui.OpFile.ToolTip = $null
            if ($o.step -and $o.steps) {
                Set-Bar $ui.AllBar ((([double]$o.step - 1) / $o.steps) * 100)
                $ui.AllText.Text = 'Step ' + $o.step + ' of ' + $o.steps
            }
            $ui.CurBar.IsIndeterminate = $true; $ui.CurText.Text = ''
            if ($op.Command -eq 'diagnose') { Add-DiagnosticStage $o.text }
        }
        'progress' {
            $ui.OpFile.Text = $(if ($o.action) { $o.action + ': ' } else { '' }) + $o.file
            $ui.OpFile.ToolTip = $o.file
            if ($null -ne $o.total -and $null -ne $o.done -and [double]$o.total -gt 0) {
                Set-Bar $ui.CurBar ([math]::Min(100, [double]$o.done / [double]$o.total * 100))
                if ($o.action -eq 'Deleting') { $ui.CurText.Text = '' + $o.done + ' of ' + $o.total + ' files' }
                else { $ui.CurText.Text = (Format-Size $o.done) + ' of ' + (Format-Size $o.total) + $(if ($o.speed) { '  ' + [char]0x00B7 + '  ' + (Format-Size $o.speed) + '/s' } else { '' }) }
            } else { $ui.CurBar.IsIndeterminate = $true; $ui.CurText.Text = '' }
            if ($null -ne $o.overall_total -and [double]$o.overall_total -gt 0) {
                $pct = [math]::Min(100, [double]$o.overall_done / [double]$o.overall_total * 100)
                Set-Bar $ui.AllBar $pct
                $ui.AllText.Text = 'Overall: ' + (Format-Size $o.overall_done) + ' of ' + (Format-Size $o.overall_total) + ' (' + [math]::Floor($pct) + '%)'
            }
        }
        'critical' {
            $op.Critical = [bool]$o.on
            $ui.CriticalNote.Visibility = $(if ($op.Critical) { 'Visible' } else { 'Collapsed' })
            $ui.CancelButton.IsEnabled = (-not $op.Critical) -and ($op.CancelMode -ne 'none') -and (-not $op.CancelAt)
        }
        'result' { $op.Result = $o }
        default { Add-Log 'warn' ('Unknown engine message: ' + $line) }
    }
}
function Stop-Tree($proc) {
    try {
        $k = New-Object Diagnostics.ProcessStartInfo (Join-Path $env:SystemRoot 'System32\taskkill.exe'), ('/T /F /PID ' + $proc.Id)
        $k.UseShellExecute = $false; $k.CreateNoWindow = $true
        [Diagnostics.Process]::Start($k).WaitForExit(5000) | Out-Null
    } catch { }
}
function Request-Cancel {
    $op = $script:Op
    if (-not $op -or $op.Critical -or $op.CancelMode -eq 'none') { return }
    $op.CancelAt = [DateTime]::Now
    $ui.CancelButton.IsEnabled = $false; $ui.CancelButton.Content = 'Cancelling...'
    Add-Log 'warn' 'Cancel requested.'
    if ($op.CancelMode -eq 'kill') { Stop-Tree $op.Proc }
    else { [IO.File]::WriteAllText((Join-Path $State 'cancel'), 'cancel', $Utf8) }  # the engine stops at the next safe point
}
function Update-Op {
    $op = $script:Op
    if (-not $op) { return }
    $n = 0
    while (-not $op.OutDone -and $op.Out.IsCompleted -and $n -lt 300) {
        $line = $null
        try { $line = $op.Out.Result } catch { }
        if ($null -eq $line) { $op.OutDone = $true } else { Receive-Line $line; $op.Out = $op.Proc.StandardOutput.ReadLineAsync() }
        $n++
    }
    while (-not $op.ErrDone -and $op.Err.IsCompleted) {
        $line = $null
        try { $line = $op.Err.Result } catch { }
        if ($null -eq $line) { $op.ErrDone = $true } else { if ($line.Trim()) { Add-Log 'warn' $line; $op.LastErr = $line }; $op.Err = $op.Proc.StandardError.ReadLineAsync() }
    }
    $t = [DateTime]::Now - $op.Start
    $ui.OpElapsed.Text = '{0:00}:{1:00}' -f [math]::Floor($t.TotalMinutes), $t.Seconds
    # A cooperative cancel that gets no answer: stop the process, unless it is changing the environment.
    if ($op.CancelAt -and $op.CancelMode -eq 'cooperative' -and -not $op.Critical -and ([DateTime]::Now - $op.CancelAt).TotalSeconds -gt 20 -and $op.Command -eq 'install') { Stop-Tree $op.Proc; $op.CancelAt = [DateTime]::Now }
    if ($op.OutDone -and $op.ErrDone) {
        $op.Proc.WaitForExit()
        Complete-Op
    }
}
function Complete-Op {
    $op = $script:Op
    $script:Op = $null
    $ui.ProgressPanel.Visibility = 'Collapsed'
    $code = $op.Proc.ExitCode
    $r = $op.Result
    if (-not $r) {
        $why = if ($op.CancelAt) { 'Cancelled.' } else { 'The engine stopped without a result (exit code ' + $code + ')' + $(if ($op.LastErr) { ': ' + $op.LastErr } else { '.' }) }
        Add-Log $(if ($op.CancelAt) { 'warn' } else { 'error' }) $why
        $r = [pscustomobject]@{ t = 'result'; ok = $false; error = $why; data = $null }
    }
    if ($op.Malformed) { Add-Log 'warn' ('' + $op.Malformed + ' malformed engine line(s) were shown as text.') }
    $r | Add-Member -NotePropertyName cancelled -NotePropertyValue ([bool]$op.CancelAt) -Force
    Set-Busy $false
    if ($r.ok) { Set-Status ($op.Label + ': done.') 'Ok' }
    elseif ($op.CancelAt) { Set-Status ($op.Label + ': cancelled.') 'Warn' }
    else { Set-Status ($op.Label + ': ' + $(if ($r.error) { $r.error } elseif ($op.LastErr) { $op.LastErr } else { 'failed, see the log.' })) 'Err' }
    # Closing was asked during the operation: close now, without the follow-up (a refresh) it would start.
    if ($script:CloseWhenDone) { $script:CloseWhenDone = $false; $window.Close(); return }
    try { & $op.OnDone $r } catch { Add-Log 'error' ('Display error: ' + $_.Exception.Message) }
}
function Merge-Data($data) {
    if (-not $data) { return }
    foreach ($p in $data.PSObject.Properties) { $script:D[$p.Name] = $p.Value }
}

# ---------------------------------------------------------------------------
# Pages
# ---------------------------------------------------------------------------
$Pages = @{
    Overview = @('System status', 'The state of this ComfyUI installation, checked when the window opened. Nothing is changed without your confirmation.')
    Models = @('Models', 'The models of the NexusTools nodes, as ComfyUI finds them. Select one or more to install or remove them.')
    GPU = @('ONNX Runtime & GPU Acceleration', 'Diagnose ONNX Runtime conflicts and manage GPU acceleration for compatible NexusTools models.')
    Paths = @('Paths', 'The model folders ComfyUI searches, in order. The first folder that has a file is the one used.')
    Backups = @('Backups', 'ONNX Runtime backups made before each repair. A recognized, valid backup can be restored.')
}
function Show-Page([string]$name) {
    foreach ($p in $Pages.Keys) { $ui['Page' + $p].Visibility = $(if ($p -eq $name) { 'Visible' } else { 'Collapsed' }) }
    $ui.PageTitle.Text = $Pages[$name][0]; $ui.PageSub.Text = $Pages[$name][1]
    $ui['Nav' + $name].IsChecked = $true
}
foreach ($n in 'Overview', 'Models', 'GPU', 'Paths', 'Backups') { $ui['Nav' + $n].Add_Checked({ param($s, $e) Show-Page $s.Tag }) }

$script:DiagStages = New-Object Collections.ArrayList
function Add-DiagnosticStage([string]$text) {
    $script:DiagStages.Add($text) | Out-Null
    $ui.OverviewBody.Children.Clear()
    $st = New-Stack
    $st.Children.Add((New-Text 'Running the diagnostics' 15 'Text' 'SemiBold' -Margin '0,0,0,10')) | Out-Null
    $i = 0
    foreach ($s in $script:DiagStages) {
        $i++
        $row = New-Stack 'Horizontal'; $row.Margin = '0,4,0,4'
        $last = ($i -eq $script:DiagStages.Count)
        $row.Children.Add((New-Text $(if ($last) { [string][char]0x25CF } else { [string][char]0x2713 }) 13 $(if ($last) { 'Accent' } else { 'Ok' }) 'Bold' -Margin '0,0,10,0')) | Out-Null
        $row.Children.Add((New-Text $s 13 $(if ($last) { 'Text' } else { 'Muted' }))) | Out-Null
        $st.Children.Add($row) | Out-Null
    }
    $st.Children.Add((New-Text 'Read-only: nothing is changed during these checks.' 12 'Muted' -Margin '0,12,0,0')) | Out-Null
    $ui.OverviewBody.Children.Add((New-Card $st)) | Out-Null
}

function New-StatusCard([string]$Heading, [string]$Value, [string]$Detail, [string]$Brush, [string]$Page, [string]$Full = '') {
    $st = New-Stack
    $top = New-Stack 'Horizontal'
    $top.Children.Add((New-Dot $Brush)) | Out-Null
    $top.Children.Add((New-Text $Heading 12 'Muted' 'SemiBold')) | Out-Null
    $st.Children.Add($top) | Out-Null
    $st.Children.Add((New-Text $Value 15 'Text' 'SemiBold' -Wrap -Margin '0,8,0,2')) | Out-Null
    if ($Detail) { $st.Children.Add((New-Text $Detail 12 'Muted' -Trim -Full $Full)) | Out-Null }
    $c = New-Card $st
    $c.Margin = '0,0,10,10'; $c.MinHeight = 104; $c.Cursor = 'Hand'; $c.Tag = $Page
    $c.ToolTip = 'Open ' + $(if ($Page -eq 'GPU') { 'ONNX Runtime' } else { $Page })
    $c.Add_MouseLeftButtonUp({ param($s, $e) Show-Page $s.Tag })
    $c
}
function Render-Overview {
    $ui.OverviewBody.Children.Clear()
    $ui.OverviewActions.Children.Clear()
    $grid = New-Object Windows.Controls.Primitives.UniformGrid
    $grid.Columns = 2
    $i = $script:D.install; $g = $script:D.gpu; $f = $script:D.folders; $m = @(Get-ModelGroups)
    if ($i) {
        $grid.Children.Add((New-StatusCard 'COMFYUI' $i.kind $i.comfy 'Ok' 'Paths')) | Out-Null
        $pyOk = [version]($i.python_version -replace '[^\d.].*$', '') -ge [version]'3.12'
        $grid.Children.Add((New-StatusCard 'PYTHON' ('Python ' + $i.python_version) $(if ($pyOk) { $i.python } else { 'Fun-CosyVoice3 needs Python 3.12 or later' }) $(if ($pyOk) { 'Ok' } else { 'Warn' }) 'Overview')) | Out-Null
    }
    if ($g) {
        $hw = (Get-List $g.hardware)
        $hwText = if ($hw.Count) { ($hw | ForEach-Object { $_.name }) -join ', ' } elseif ($g.device) { $g.device } else { 'No NVIDIA GPU found' }
        $grid.Children.Add((New-StatusCard 'GPU' $hwText $(if ($hw.Count) { 'Driver ' + $hw[0].driver + $(if ($hw[0].memory) { ', ' + $hw[0].memory }) } else { 'nvidia-smi was not found' }) $(if ($hw.Count -or $g.device) { 'Ok' } else { 'Muted' }) 'GPU')) | Out-Null
        if ($g.torch_error) { $grid.Children.Add((New-StatusCard 'PYTORCH / CUDA' 'PyTorch cannot be loaded' $g.torch_error 'Err' 'GPU')) | Out-Null }
        else {
            $grid.Children.Add((New-StatusCard 'PYTORCH / CUDA' ('PyTorch ' + $g.torch) $(if ($g.cuda) { 'CUDA ' + $g.cuda + $(if ($g.gpu) { ', GPU available' } else { ', no GPU available' }) } else { 'CPU-only build' }) $(if ($g.gpu) { 'Ok' } else { 'Warn' }) 'GPU')) | Out-Null
        }
        $ortText = switch ($g.state) { 'ok' { 'Runs on the GPU' } 'problem' { 'Needs attention' } 'no_gpu' { 'Not checked: no GPU' } default { 'Not checked' } }
        $pk = ((Get-List $g.packages) | ForEach-Object { $_.name + ' ' + $_.version }) -join ', '
        $grid.Children.Add((New-StatusCard 'ONNX RUNTIME' $ortText $(if ($pk) { $pk } else { 'not installed' }) $(switch ($g.state) { 'ok' { 'Ok' } 'problem' { 'Err' } default { 'Muted' } }) 'GPU')) | Out-Null
    }
    if ($m.Count) {
        $ok = @($m | Where-Object { $_.status -eq 'Installed' }).Count
        $bad = @($m | Where-Object { $_.status -eq 'Invalid' }).Count
        $part = @($m | Where-Object { $_.status -eq 'Incomplete' }).Count
        $detail = @(); if ($part) { $detail += "$part incomplete" }; if ($bad) { $detail += "$bad invalid" }
        $grid.Children.Add((New-StatusCard 'MODELS' ("$ok of $($m.Count) model groups installed") $(if ($detail) { $detail -join ', ' } elseif ($ok -eq $m.Count) { 'No download is required' } else { 'Missing model groups can be installed' }) $(if ($bad) { 'Err' } elseif ($ok -eq $m.Count) { 'Ok' } else { 'Warn' }) 'Models')) | Out-Null
    }
    if ($f) {
        if ($f.error) { $grid.Children.Add((New-StatusCard 'MODEL FOLDERS' 'Cannot be read' $f.error 'Err' 'Paths')) | Out-Null }
        else {
            $ext = (Get-List $f.sections).Count - 1
            $grid.Children.Add((New-StatusCard 'MODEL FOLDERS' $(if ($ext -gt 0) { "$ext external configuration" + $(if ($ext -gt 1) { 's' }) } else { 'Default folders' }) $(if ($f.yaml_exists) { 'extra_model_paths.yaml found' } else { 'No extra_model_paths.yaml' }) $(if ((Get-List $f.warnings).Count) { 'Warn' } else { 'Ok' }) 'Paths' $(if ($f.yaml_exists) { $f.yaml } else { '' }))) | Out-Null
        }
    }
    if ($null -ne $script:D.backups) {
        $b = (Get-List $script:D.backups)
        $v = @($b | Where-Object { $_.valid }).Count
        $grid.Children.Add((New-StatusCard 'BACKUPS' $(if ($b.Count) { "$($b.Count) ONNX Runtime backup" + $(if ($b.Count -gt 1) { 's' }) } else { 'No backups' }) $(if ($b.Count) { "$v can be restored" } else { 'A backup is made before each repair' }) 'Muted' 'Backups')) | Out-Null
    }
    $ui.OverviewBody.Children.Add($grid) | Out-Null
    $ui.OverviewActions.Children.Add((New-Button 'Run the diagnostics again' 'Btn' { Start-Diagnose } -Action)) | Out-Null
}

# The groups shown: the engine's six, except that groups using the very same files (B and D, shared_with) make one group,
# with one checkbox that selects both, one status and the size of those files counted once. The engine keeps its six ids.
function Get-ModelGroups {
    $all = Get-List $script:D.models
    $done = @{}
    foreach ($m in $all) {
        if ($done[$m.id]) { continue }
        $set = @(@($m) + @($all | Where-Object { $m.shared_with -and $_.id -eq $m.shared_with }))
        foreach ($x in $set) { $done[$x.id] = 1 }
        $st = @($set | ForEach-Object { $_.status } | Select-Object -Unique)
        [pscustomobject]@{
            label = ($set | ForEach-Object { $_.label }) -join ' / '
            note = $(if ($set.Count -gt 1) { 'Shared model files for both diarization methods' } else { '' })
            status = $(if ($st -contains 'Invalid') { 'Invalid' } elseif ($st.Count -eq 1) { $st[0] } else { 'Incomplete' })
            size = ($set | ForEach-Object { [double]$_.size } | Measure-Object -Maximum).Maximum
            location = $m.location
            files = @($set | ForEach-Object { $_.files } | Where-Object { $_ } | ForEach-Object { '' + $_ } | Select-Object -Unique)
            details = @($set | ForEach-Object { $_.details } | Where-Object { $_ } | Select-Object -Unique)
            models = $set
        }
    }
}
$script:ModelChecks = @()
function Render-Models {
    $ui.ModelsBody.Children.Clear(); $ui.ModelsLeft.Children.Clear(); $ui.ModelsRight.Children.Clear()
    $script:ModelChecks = @()
    $f = $script:D.folders
    if ($f -and $f.error) { $ui.ModelsBody.Children.Add((New-Card (New-Text $f.error 13 'Err' -Wrap) 'Err')) | Out-Null }
    foreach ($m in @(Get-ModelGroups)) {
        $g = New-Object Windows.Controls.Grid
        foreach ($w in 'Auto', '*', 'Auto', 'Auto') {
            $cd = New-Object Windows.Controls.ColumnDefinition
            $cd.Width = $(if ($w -eq '*') { New-Object Windows.GridLength 1, 'Star' } else { [Windows.GridLength]::Auto })
            $g.ColumnDefinitions.Add($cd)
        }
        $cb = New-Object Windows.Controls.CheckBox
        $cb.Style = $app.Resources['Check']; $cb.Tag = $m.models; $cb.Margin = '0,0,16,0'
        $cb.Add_Checked({ Update-ModelActions }); $cb.Add_Unchecked({ Update-ModelActions })
        $cb.ToolTip = 'Select ' + $m.label
        $script:ModelChecks += $cb
        $info = New-Stack
        $head = New-Stack 'Horizontal'
        $head.Children.Add((New-Text $m.label 14 'Text' 'SemiBold')) | Out-Null
        $info.Children.Add($head) | Out-Null
        if ($m.note) { $info.Children.Add((New-Text $m.note 12 'Muted' -Margin '0,2,0,0')) | Out-Null }
        $loc = if ($m.location) { $m.location } elseif ($m.status -eq 'Missing') { 'Not installed' } else { '' }
        $info.Children.Add((New-Text $loc 12 'Muted' -Trim -Margin '0,2,0,0' -Full (((Get-List $m.files) | ForEach-Object { '' + $_ }) -join "`n"))) | Out-Null
        $size = New-Text $(if ([double]$m.size -gt 0) { Format-Size $m.size } else { '' }) 13 'Muted' -Margin '16,0,16,0'
        $size.VerticalAlignment = 'Center'
        $pill = New-Pill $m.status (Get-StatusBrush $m.status)
        [Windows.Controls.Grid]::SetColumn($info, 1); [Windows.Controls.Grid]::SetColumn($size, 2); [Windows.Controls.Grid]::SetColumn($pill, 3)
        foreach ($x in $cb, $info, $size, $pill) { $g.Children.Add($x) | Out-Null }
        $card = New-Card $g
        $card.Padding = '16,9'; $card.Margin = '0,0,0,6'  # every group fits without scrolling at the default size
        $card.ToolTip = (@($m.details) -join "`n")
        $card.Cursor = 'Hand'; $card.Tag = $cb
        $card.Add_MouseLeftButtonUp({ param($s, $e) if ($s.Tag.IsEnabled -and -not $s.Tag.IsMouseOver) { $s.Tag.IsChecked = -not $s.Tag.IsChecked } })
        $ui.ModelsBody.Children.Add($card) | Out-Null
    }
    $ui.ModelsLeft.Children.Add((New-Button 'Select all' 'Link' { foreach ($c in $script:ModelChecks) { $c.IsChecked = $true } })) | Out-Null
    $ui.ModelsLeft.Children.Add((New-Button 'Clear' 'Link' { foreach ($c in $script:ModelChecks) { $c.IsChecked = $false } })) | Out-Null
    $ui.ModelsRight.Children.Add((New-Button 'Check again' 'Btn' { Start-Refresh 'models' } -Action)) | Out-Null
    $script:RemoveButton = New-Button '_Remove selected' 'Danger' { Invoke-Remove }
    $script:InstallButton = New-Button '_Install selected' 'Primary' { Invoke-Install }
    $ui.ModelsRight.Children.Add($script:RemoveButton) | Out-Null
    $ui.ModelsRight.Children.Add($script:InstallButton) | Out-Null
    Update-ModelActions
}
function Get-SelectedModels { @($script:ModelChecks | Where-Object { $_.IsChecked } | ForEach-Object { $_.Tag }) }
# Contextual actions: missing or incomplete models can be installed; models with files present can be removed.
function Update-ModelActions {
    if (-not $script:InstallButton) { return }
    $sel = Get-SelectedModels
    $canInstall = @($sel | Where-Object { $_.status -in 'Missing', 'Incomplete' }).Count -gt 0
    $canRemove = @($sel | Where-Object { $_.status -in 'Installed', 'Incomplete', 'Invalid' }).Count -gt 0
    $script:InstallButton.IsEnabled = $canInstall -and -not $script:Op
    $script:RemoveButton.IsEnabled = $canRemove -and -not $script:Op
    $ui.ModelsHint.Text = if (-not $sel.Count) { 'Select models to install or remove them. Installed files are never downloaded again.' }
    elseif (-not $canInstall) { 'The selected models are installed: they can only be removed.' }
    elseif (-not $canRemove) { 'The selected models are not installed: they can only be installed.' }
    else { 'Missing files can be installed, and installed files removed.' }
}

function Render-Gpu {
    $ui.GpuBody.Children.Clear(); $ui.GpuActions.Children.Clear()
    $g = $script:D.gpu; $mg = $script:D.manager
    if (-not $g) { return }
    $title, $brush = switch ($g.state) {
        'ok' { 'ONNX Runtime GPU acceleration is working', 'Ok' }
        'problem' { $(if ($g.repair) { 'ONNX Runtime needs repair' } else { 'ONNX Runtime has a problem' }), 'Err' }
        'no_gpu' { 'No NVIDIA GPU available', 'Muted' }
        default { 'PyTorch could not be loaded', 'Err' }
    }
    $st = New-Stack
    $top = New-Stack 'Horizontal'; $top.Children.Add((New-Dot $brush)) | Out-Null; $top.Children.Add((New-Text $title 15 'Text' 'SemiBold')) | Out-Null
    $st.Children.Add($top) | Out-Null
    $msg = switch ($g.state) {
        'ok' { 'onnxruntime-gpu runs on the ' + $g.device + '. Nothing to repair.' }
        'no_gpu' { $(if ((Get-List $g.hardware).Count) { 'An NVIDIA GPU is installed, but this PyTorch cannot use it (a CPU-only build, or a driver problem). ONNX Runtime is left as it is; NexusTools models run on the CPU.' } else { 'NexusTools models run on the CPU. ONNX Runtime is left as it is: no GPU build is offered without an NVIDIA GPU.' }) }
        default { $g.problem }
    }
    $st.Children.Add((New-Text $msg 13 'Text' -Wrap -Margin '0,8,0,0')) | Out-Null
    if ($g.effect) { $st.Children.Add((New-Text ('Effect: ' + $g.effect) 13 'Muted' -Wrap -Margin '0,6,0,0')) | Out-Null }
    if ((Get-List $g.others).Count) { $st.Children.Add((New-Text ('Custom nodes asking for another build (installing or updating them can bring it back): ' + ((Get-List $g.others) -join ', ')) 13 'Muted' -Wrap -Margin '0,6,0,0')) | Out-Null }
    if ($g.why) { $st.Children.Add((New-Text ('No repair is offered: ' + $g.why) 13 'Warn' -Wrap -Margin '0,6,0,0')) | Out-Null }
    $ui.GpuBody.Children.Add((New-Card $st $brush)) | Out-Null
    $hw = (Get-List $g.hardware)
    $pk = ((Get-List $g.packages) | ForEach-Object { $_.name + ' ' + $_.version + $(if ($_.overwritten) { ' (' + $_.overwritten + ' files overwritten)' }) }) -join ', '
    $act = if ($g.active) { $g.active.package_name + ' ' + $g.active.'__version__' + $(if ($g.active.cuda_version) { ', built for CUDA ' + $g.active.cuda_version }) } else { 'none' }
    $test = if ($g.state -in 'ok', 'problem') { $(if ($g.cuda_ok) { 'Passed: a test model ran on CUDA without CPU fallback' } else { 'Failed' + $(if ($g.cuda_error) { ': ' + $g.cuda_error }) }) } else { 'Not run' }
    $bl = if (-not $mg -or -not (Get-List $mg.places).Count) { 'ComfyUI-Manager not found' } elseif ((Get-List $mg.todo).Count) { 'Not protected: ComfyUI-Manager may install other ONNX Runtime builds' } else { 'Protected: ComfyUI-Manager skips the other ONNX Runtime builds' }
    $rows = @(
        , @('GPU hardware', $(if ($hw.Count) { ($hw | ForEach-Object { $_.name + ' (driver ' + $_.driver + ')' }) -join ', ' } else { 'No NVIDIA driver found' }))
        , @('PyTorch', $(if ($g.torch_error) { $g.torch_error } else { '' + $g.torch }), $(if ($g.torch_error) { 'Err' }))
        , @('CUDA (PyTorch)', $(if ($g.cuda) { '' + $g.cuda } else { 'none' }))
        , @('cuDNN', $(if ($g.cudnn) { '' + $g.cudnn } else { 'unknown' }))
        , @('ONNX Runtime packages', $(if ($pk) { $pk } else { 'none installed' }))
        , @('Active ONNX Runtime files', $act)
        , @('GPU execution test', $test, $(if ($g.cuda_ok) { 'Ok' } elseif ($g.state -eq 'problem') { 'Err' }))
        , @('ComfyUI-Manager', $bl, $(if ($mg -and (Get-List $mg.todo).Count -and (Get-List $mg.places).Count) { 'Warn' }))
    )
    $ui.GpuBody.Children.Add((New-Card (New-KeyValue $rows))) | Out-Null
    $ui.GpuActions.Children.Add((New-Button 'Check again' 'Btn' { Start-Refresh 'gpu' } -Action)) | Out-Null
    if ($mg -and (Get-List $mg.todo).Count -and $g.state -eq 'ok') { $ui.GpuActions.Children.Add((New-Button 'Protect in ComfyUI-Manager' 'Btn' { Invoke-Protect } -Action)) | Out-Null }
    if ($g.repair) { $ui.GpuActions.Children.Add((New-Button $(if ($g.repair.install) { 'Install ONNX Runtime' } else { 'Repair ONNX Runtime' }) 'Primary' { Invoke-Repair } -Action)) | Out-Null }
}

function Render-Paths {
    $ui.PathsBody.Children.Clear(); $ui.PathsActions.Children.Clear()
    $f = $script:D.folders
    if (-not $f) { return }
    if ($f.error) { $ui.PathsBody.Children.Add((New-Card (New-Text $f.error 13 'Err' -Wrap) 'Err')) | Out-Null }
    foreach ($w in (Get-List $f.warnings)) { if ($w) { $ui.PathsBody.Children.Add((New-Card (New-Text $w 13 'Warn' -Wrap) 'Warn')) | Out-Null } }
    $names = @{ audio_separation = 'audio_separation  (Mel-Band RoFormer)'; diarization = 'diarization  (models A to D)'; cosyvoice = 'cosyvoice  (Fun-CosyVoice3)' }
    foreach ($cat in 'audio_separation', 'diarization', 'cosyvoice') {
        $st = New-Stack
        $st.Children.Add((New-Text $names[$cat] 14 'Text' 'SemiBold' -Margin '0,0,0,6')) | Out-Null
        $i = 0
        foreach ($r in @($f.roots.$cat)) {
            if (-not $r) { continue }
            $i++
            $row = New-Object Windows.Controls.DockPanel; $row.Margin = '0,4,0,0'
            $num = New-Text ("$i.") 13 'Muted' -Margin '0,0,10,0'; [Windows.Controls.DockPanel]::SetDock($num, 'Left')
            $tag = New-Text $(if ($r.exists) { $r.source } else { $r.source + ', does not exist yet' }) 12 $(if ($r.exists) { 'Muted' } else { 'Warn' }) -Margin '12,0,0,0'
            [Windows.Controls.DockPanel]::SetDock($tag, 'Right')
            $row.Children.Add($num) | Out-Null; $row.Children.Add($tag) | Out-Null; $row.Children.Add((New-Text $r.path 13 'Text' -Trim)) | Out-Null
            $st.Children.Add($row) | Out-Null
        }
        $ui.PathsBody.Children.Add((New-Card $st)) | Out-Null
    }
    $yst = New-Stack
    $yst.Children.Add((New-Text 'extra_model_paths.yaml' 14 'Text' 'SemiBold' -Margin '0,0,0,6')) | Out-Null
    if ($f.yaml_exists) {
        $yst.Children.Add((New-Text $f.yaml 13 'Text' -Trim)) | Out-Null
        $yst.Children.Add((New-Text 'An external models folder (on another drive, for example) can be added to it for the three NexusTools model types. Existing models are never moved; the file is backed up first.' 12 'Muted' -Wrap -Margin '0,6,0,0')) | Out-Null
    } else {
        $yst.Children.Add((New-Text 'Not found: NexusTools uses the default ComfyUI\models folders above.' 13 'Muted' -Wrap)) | Out-Null
        $yst.Children.Add((New-Text 'To use another drive, create the file from ComfyUI''s extra_model_paths.yaml.example, then restart ComfyUI and this utility.' 12 'Muted' -Wrap -Margin '0,6,0,0')) | Out-Null
    }
    $ui.PathsBody.Children.Add((New-Card $yst)) | Out-Null
    if ($f.yaml_exists -and -not $f.error) { $ui.PathsActions.Children.Add((New-Button '_Add an external models folder...' 'Primary' { Invoke-AddFolder } -Action)) | Out-Null }
}

function Render-Backups {
    $ui.BackupsBody.Children.Clear(); $ui.BackupsActions.Children.Clear()
    if ($null -eq $script:D.backups) { return }
    $list = @($script:D.backups | Where-Object { $_ })
    if (-not $list.Count) { $ui.BackupsBody.Children.Add((New-Card (New-Text 'No ONNX Runtime backup was found. A backup is made before each repair.' 13 'Muted' -Wrap))) | Out-Null }
    foreach ($b in $list) {
        $g = New-Object Windows.Controls.Grid
        $g.ColumnDefinitions.Add((New-Object Windows.Controls.ColumnDefinition))
        $g.ColumnDefinitions.Add((New-Object Windows.Controls.ColumnDefinition -Property @{ Width = [Windows.GridLength]::Auto }))
        $st = New-Stack
        $when = try { ([DateTime]::Parse($b.created, $Inv)).ToString('d MMMM yyyy, HH:mm', $Inv) } catch { if ($b.created) { $b.created } else { 'Unknown date' } }
        $head = New-Stack 'Horizontal'
        $head.Children.Add((New-Text $when 14 'Text' 'SemiBold')) | Out-Null
        if ($b.legacy) { $head.Children.Add((New-Text '   earlier version location' 12 'Muted')) | Out-Null }
        $st.Children.Add($head) | Out-Null
        $st.Children.Add((New-Text ('Restores: ' + $(if ($b.before) { $b.before } else { 'no ONNX Runtime' })) 13 'Text' -Margin '0,6,0,0')) | Out-Null
        if ($null -ne $b.after) { $st.Children.Add((New-Text ('Left by the repair: ' + $(if ($b.after) { $b.after } else { 'nothing' })) 12 'Muted')) | Out-Null }
        $st.Children.Add((New-Text $b.folder 12 'Muted' -Trim -Margin '0,4,0,0')) | Out-Null
        $st.Children.Add((New-Text $(if ($b.valid) { '' + $b.files + ' files, ' + (Format-Size $b.size) + '. Valid: can be restored.' } else { 'Cannot be restored: ' + $b.reason + '.' }) 12 $(if ($b.valid) { 'Ok' } else { 'Warn' }) -Wrap -Margin '0,4,0,0')) | Out-Null
        $btns = New-Stack 'Horizontal'; $btns.VerticalAlignment = 'Center'
        $btns.Children.Add((New-Button 'Open folder' 'Link' { param($s, $e) Start-Process -FilePath (Join-Path $env:SystemRoot 'explorer.exe') -ArgumentList ('"' + $s.Tag + '"') } $b.folder)) | Out-Null
        if ($b.valid) { $btns.Children.Add((New-Button 'Restore...' 'Primary' { param($s, $e) Invoke-Rollback $s.Tag } $b -Action)) | Out-Null }
        [Windows.Controls.Grid]::SetColumn($btns, 1)
        $g.Children.Add($st) | Out-Null; $g.Children.Add($btns) | Out-Null
        $ui.BackupsBody.Children.Add((New-Card $g)) | Out-Null
    }
    $note = 'New backups go to ' + (Join-Path $BackupRoot 'onnxruntime') + '. Backups of extra_model_paths.yaml go to ' + (Join-Path $BackupRoot 'configuration') + '. Nothing here is deleted automatically, and no file found in a backup folder is run.'
    $ui.BackupsBody.Children.Add((New-Text $note 12 'Muted' -Wrap -Margin '2,4,0,0')) | Out-Null
    $ui.BackupsActions.Children.Add((New-Button 'Check again' 'Btn' { Start-Refresh 'gpu' } -Action)) | Out-Null
}
function Render-All { Render-Overview; Render-Models; Render-Gpu; Render-Paths; Render-Backups }

# ---------------------------------------------------------------------------
# Operations
# ---------------------------------------------------------------------------
function Start-Diagnose {
    $script:DiagStages.Clear()
    $ui.OverviewActions.Children.Clear()
    Add-DiagnosticStage 'Starting the engine'
    Start-Op 'diagnose' @{} 'Running the diagnostics' {
        param($r)
        Merge-Data $r.data
        if (-not $r.ok) {
            $ui.OverviewBody.Children.Clear()
            $ui.OverviewBody.Children.Add((New-Card (New-Text ('The diagnostics could not be completed: ' + $r.error + ' See the log for details.') 13 'Err' -Wrap) 'Err')) | Out-Null
            $ui.OverviewActions.Children.Add((New-Button 'Run the diagnostics again' 'Primary' { Start-Diagnose } -Action)) | Out-Null
            return
        }
        Render-All
        Set-Status ('Diagnostics completed at ' + [DateTime]::Now.ToString('HH:mm') + '.') 'Ok'
    } 'kill' | Out-Null
}
# kind: models (folders and models) or gpu (GPU, ComfyUI-Manager and backups).
function Start-Refresh([string]$kind) {
    Start-Op $kind @{} $(if ($kind -eq 'models') { 'Checking the models' } else { 'Checking ONNX Runtime' }) {
        param($r)
        Merge-Data $r.data
        Render-All
    } 'kill' | Out-Null
}
function Invoke-Install {
    $ids = @(Get-SelectedModels | Where-Object { $_.status -in 'Missing', 'Incomplete' } | ForEach-Object { $_.id })
    if (-not $ids.Count) { return }
    Start-Op 'install-plan' @{ groups = $ids } 'Preparing the installation' {
        param($r)
        if (-not $r.ok) { return }
        $plans = @($r.data.plans | Where-Object { $_ })
        if (-not $plans.Count) { Show-Dialog -Heading 'Nothing to install' -Message 'The selected models are installed, or invalid. An invalid file is never replaced: remove it first.' | Out-Null; return }
        foreach ($p in $plans) { if ($p.error) { Add-Log 'warn' ('Not possible in ' + $p.label + ': ' + $p.error) } }
        $valid = @($plans | Where-Object { -not $_.error })
        if (-not $valid.Count) { Show-Dialog -Heading 'Not possible' -Message ((@($plans | ForEach-Object { $_.error })) -join "`n") | Out-Null; return }
        $plan = $valid[0]
        # No extra_model_paths.yaml and one destination: the click on Install selected is the request, the download starts at once.
        # Otherwise one choice: the external models folder(s) first, then the default one. Choosing an external folder also
        # authorizes the extra_model_paths.yaml lines shown with it: no second dialog. The default choice never changes the file.
        if ($r.data.yaml_exists -or $valid.Count -gt 1) {
            $shown = @(@($plans | Where-Object { $_.kind -eq 'external' }) + @($plans | Where-Object { $_.kind -ne 'external' }))
            $script:Plans = $shown
            $many = @($shown | Where-Object { $_.kind -eq 'external' }).Count -gt 1
            $choices = @(foreach ($p in $shown) {
                    $t = if ($p.kind -eq 'external') { 'Install in the external models directory' + $(if ($many) { ' (' + $p.label + ')' }) } else { 'Install in the default ComfyUI models directory' }
                    $t += "`n" + ((@($p.folders.PSObject.Properties) | ForEach-Object { $_.Value }) -join "`n")
                    if ($p.register) { $t += "`n" + 'Registers ' + (@($p.register.values.PSObject.Properties | ForEach-Object { $_.Name }) -join ', ') + ' in extra_model_paths.yaml, section "' + $p.register.section + '"' }
                    if ($p.error) { $t += "`n" + 'Not possible: ' + $p.error }
                    $t
                })
            $describe = { param($i) $p = $script:Plans[$i]
                if ($p.error) { return 'Not possible: ' + $p.error }
                $l = @('To download: ' + (Format-Size $p.download) + ' of ' + (Format-Size $p.total) + '.') + (Get-List $p.notes)
                if ($p.register) { $l += ''; $l += 'Lines added to extra_model_paths.yaml (backed up first):'; $l += (Get-List $p.register.lines) }
                $l -join "`r`n" }
            $a = Show-Dialog -Heading 'Where should the models go?' -Message $(if ($r.data.yaml_exists) { 'extra_model_paths.yaml is present. Choose the external models directory (NexusTools registers its folders there when needed), or the default ComfyUI models directory (the file is not changed). Files already installed and valid are kept. The file list is in the log.' } else { 'Choose the destination folder. Files already installed and valid are kept as they are. The file list is in the log.' }) `
                -Choices $choices -Enabled @($shown | ForEach-Object { -not $_.error }) -OnChoice $describe -Ok 'Install' -Cancel 'Cancel'
            if (-not $a.ok) { Set-Status 'Nothing was downloaded.'; return }
            $plan = $shown[$a.choice]
            if ($plan.error) { return }  # a disabled choice cannot be chosen
        }
        if ($plan.register) { Add-Log 'info' ('extra_model_paths.yaml, section "' + $plan.register.section + '": ' + ((Get-List $plan.register.lines) -join ' | ')) }
        Add-Log 'info' ('Destination: ' + $plan.label + '. Total: ' + (Format-Size $plan.total) + ', to download: ' + (Format-Size $plan.download) + '.')
        foreach ($i in (Get-List $plan.items)) { Add-Log 'info' ('  ' + $i.path + '   ' + (Format-Size $i.size) + $(if ($i.kind -eq 'S') { ' (archive)' }) + $(if ([double]$i.partial -gt 0) { '   [partial, resumes]' })) }
        foreach ($n in (Get-List $plan.notes)) { Add-Log 'warn' $n }
        Start-Op 'install' @{ groups = @($plan.groups); dest = $plan.index; token = $plan.token } 'Installing models' { param($r) Start-Refresh 'models' } 'cooperative' | Out-Null
    } 'kill' | Out-Null
}
function Invoke-Remove {
    $ids = @(Get-SelectedModels | Where-Object { $_.status -ne 'Missing' } | ForEach-Object { $_.id })
    if (-not $ids.Count) { return }
    Start-Op 'remove-plan' @{ groups = $ids } 'Preparing the removal' {
        param($r)
        if (-not $r.ok) { return }
        $p = $r.data
        $files = @($p.files | Where-Object { $_ })
        $kept = @($p.kept | Where-Object { $_ })
        $keptText = @($kept | ForEach-Object { 'Kept: ' + $_.path + '   (' + $_.reason + ')' })
        if (-not $files.Count) {
            Show-Dialog -Heading 'Nothing to delete' -Message 'The selected models have no file of their own: their files are also used by models you keep.' -Details ($keptText -join "`r`n") | Out-Null
            return
        }
        $lines = @($files | ForEach-Object { $_.path + '   ' + (Format-Size $_.size) })
        if ($keptText) { $lines += ''; $lines += $keptText }
        # External model folders: which ones go (nothing else in them) or stay, and the extra_model_paths.yaml entries removed.
        $fold = @($p.folders | Where-Object { $_ })
        $edits = @($p.yaml | Where-Object { $_ })
        $gone = @($fold | Where-Object { $_.action -eq 'remove' })
        if ($fold.Count) {
            $lines += ''; $lines += 'Folders:'
            $lines += @($fold | ForEach-Object { if ($_.action -eq 'remove') { '  Removed (empty afterwards): ' + $_.path } else { '  Kept: ' + $_.path + '   (' + $_.reason + ')' } })
            $lines += ''
            if ($edits.Count) {
                $lines += 'extra_model_paths.yaml (backed up first):'
                $lines += @($edits | ForEach-Object { '  Removes "' + $_.key + '" from section "' + $_.section + '"' + $(if ($_.section_removed) { ', then the section, left empty' }) })
            }
            else { $lines += 'extra_model_paths.yaml: not changed.' }
        }
        $a = Show-Dialog -Heading ('Delete ' + $files.Count + ' file' + $(if ($files.Count -gt 1) { 's' }) + ' (' + (Format-Size $p.total) + ')?') `
            -Message $(if ($gone.Count) { 'These files will be permanently deleted, then the external folders they leave empty, and their extra_model_paths.yaml entries. Other files and folders are kept. Reinstalling downloads the models again.' } else { 'These files will be permanently deleted. Folders and other files are left as they are. Reinstalling downloads them again.' }) `
            -Details ($lines -join "`r`n") -Ok 'Delete permanently' -OkStyle 'Danger' -Cancel 'Cancel' -Note $p.warning
        if (-not $a.ok) { Set-Status 'Nothing was deleted.'; return }
        Start-Op 'remove' @{ groups = @($p.groups); files = @($files | ForEach-Object { $_.path }); token = $p.token } 'Removing models' { param($r) Start-Refresh 'models' } 'none' | Out-Null
    } 'kill' | Out-Null
}
function Invoke-Repair {
    $g = $script:D.gpu
    if (-not $g.repair) { return }
    $steps = @(
        '1. Back up the current ONNX Runtime files, check the backup, and write ROLLBACK.bat next to it.'
        '2. Remove ' + $(if ((Get-List $g.repair.removes).Count) { (Get-List $g.repair.removes) -join ', ' } else { 'nothing (none installed)' }) + '.'
        '3. Install onnxruntime-gpu ' + $g.repair.target + ', built for CUDA ' + $g.repair.cuda_major + ' like your PyTorch, without other packages (--no-deps).'
        '4. Test it on the GPU, and restore the previous state by itself if anything fails.'
        ''
        'Backup folder: ' + (Join-Path $BackupRoot 'onnxruntime')
        'Download: about 160-230 MB from PyPI.'
    )
    $a = Show-Dialog -Heading $(if ($g.repair.install) { 'Install ONNX Runtime?' } else { 'Repair ONNX Runtime?' }) `
        -Message ('Close ComfyUI first. With ComfyUI closed, the repair will:') -Details ($steps -join "`r`n") -Ok 'Start the repair' -Cancel 'Cancel' `
        -Note 'Once it starts changing the Python environment, the repair cannot be cancelled and this window stays open until it is finished.'
    if (-not $a.ok) { Set-Status 'Nothing was changed.'; return }
    Start-Op 'repair' @{} 'Repairing ONNX Runtime' {
        param($r)
        $script:AfterRepair = [bool]$r.ok
        Start-Op 'gpu' @{} 'Checking ONNX Runtime' {
            param($r2)
            Merge-Data $r2.data; Render-All
            if ($script:AfterRepair -and $script:D.gpu.state -eq 'ok' -and (Get-List $script:D.manager.todo).Count) { Invoke-Protect }
        } 'kill' | Out-Null
    } 'cooperative' | Out-Null
}
function Invoke-Protect {
    $todo = @($script:D.manager.todo | Where-Object { $_ })
    if (-not $todo.Count) { return }
    $lines = @($todo | ForEach-Object { $_.file + ':  ' + (@($_.add) -join ', ') })
    $lines += ''
    $lines += 'Limits of this protection:'
    $lines += '- Only installs made by ComfyUI-Manager (its window and cm-cli) read these files. Manual pip or uv commands, install.py scripts and other installers ignore them.'
    $lines += '- The copy inside the Python packages folder (comfyui_manager) is deleted when ComfyUI-Manager is updated or reinstalled: check again here to see it.'
    $lines += '- A node that needs OpenVINO or DirectML acceleration runs on the CPU instead.'
    $lines += '- To undo it, delete those lines.'
    $a = Show-Dialog -Heading 'Protect ONNX Runtime in ComfyUI-Manager?' -Message 'Some custom nodes ask for another ONNX Runtime build, and ComfyUI-Manager installs it again when such a node is installed or updated. ComfyUI-Manager can be told to skip these packages. Lines to add (existing lines are kept):' `
        -Details ($lines -join "`r`n") -Ok 'Add these lines' -Cancel 'Not now'
    if (-not $a.ok) { Set-Status 'ComfyUI-Manager was not changed.'; return }
    Start-Op 'protect' @{} 'Protecting ONNX Runtime in ComfyUI-Manager' { param($r) Start-Refresh 'gpu' } 'none' | Out-Null
}
function Invoke-Rollback($b) {
    $a = Show-Dialog -Heading 'Restore this backup?' -Message ('Close ComfyUI first. This removes the ONNX Runtime installed now, puts back ' + $(if ($b.before) { $b.before } else { 'the state without ONNX Runtime' }) + ', and checks every restored file against the backup.') `
        -Details $b.folder -Ok 'Restore' -Cancel 'Cancel' -Note 'Once it starts changing the Python environment, the restore cannot be cancelled and this window stays open until it is finished.'
    if (-not $a.ok) { Set-Status 'Nothing was changed.'; return }
    Start-Op 'rollback' @{ folder = $b.folder } 'Restoring ONNX Runtime' { param($r) Start-Refresh 'gpu' } 'cooperative' | Out-Null
}
function Select-Folder {
    $d = New-Object Windows.Forms.FolderBrowserDialog
    $d.Description = 'Choose the external models folder. NexusTools models go into its audio_separation, diarization and cosyvoice subfolders.'
    $d.ShowNewFolderButton = $true
    $owner = New-Object Windows.Forms.NativeWindow
    $owner.AssignHandle((New-Object Windows.Interop.WindowInteropHelper $window).Handle)
    try { if ($d.ShowDialog($owner) -eq 'OK') { return $d.SelectedPath } } finally { $owner.ReleaseHandle() }
    $null
}
function Invoke-AddFolder {
    $folder = Select-Folder
    if (-not $folder) { return }
    $script:PendingFolder = $folder  # read by the scriptblocks below, which run after this function has returned
    Start-Op 'yaml-plan' @{ folder = $folder } 'Preparing extra_model_paths.yaml' {
        param($r)
        if (-not $r.ok) { return }
        $p = $r.data
        if (-not $p.possible) {
            $manual = @($p.manual | Where-Object { $null -ne $_ })
            Show-Dialog -Heading 'extra_model_paths.yaml was not changed' -Message $p.reason -Details $(if ($manual.Count) { "To register the folder yourself, add these lines at the end of the file, then restart ComfyUI:`r`n`r`n" + ($manual -join "`r`n") } else { '' }) | Out-Null
            return
        }
        $a = Show-Dialog -Heading 'Add this folder to extra_model_paths.yaml?' -Message ('These lines will be added at the end of ' + $p.file + '. The rest of the file stays as it is, byte for byte, after a backup to ' + (Join-Path $BackupRoot 'configuration') + '.') `
            -Details (@($p.lines) -join "`r`n") -Ok 'Add the lines' -Cancel 'Cancel' -Note 'Restart ComfyUI afterwards: it reads extra_model_paths.yaml only when it starts (R is not enough). Existing models are not moved.' -NoteBrush 'Muted'
        if (-not $a.ok) { Set-Status 'Nothing was changed.'; return }
        Start-Op 'yaml-add' @{ folder = $script:PendingFolder; lines = @($p.lines) } 'Updating extra_model_paths.yaml' {
                param($r)
                if ($r.ok) { Show-Dialog -Heading 'Folder added' -Message ('extra_model_paths.yaml was updated. The previous file is saved as ' + $r.data.saved + '. Restart ComfyUI to use the new folder; it can now be chosen when installing models.') | Out-Null }
                elseif ((Get-List $r.data.manual).Count) { Show-Dialog -Heading 'extra_model_paths.yaml was not changed' -Message $r.error -Details ("Add these lines yourself, then restart ComfyUI:`r`n`r`n" + ((Get-List $r.data.manual) -join "`r`n")) | Out-Null }
                Start-Refresh 'models'
            } 'none' | Out-Null
    } 'kill' | Out-Null
}

# ---------------------------------------------------------------------------
# Wiring
# ---------------------------------------------------------------------------
$timer = New-Object Windows.Threading.DispatcherTimer
$timer.Interval = [TimeSpan]::FromMilliseconds(100)
$timer.Add_Tick({
        try { Update-Op } catch { Add-Log 'error' ('Window error: ' + $_.Exception.Message) }
    })
$ui.CancelButton.Add_Click({ Request-Cancel })
$ui.CloseButton.Add_Click({ $window.Close() })
$ui.LogButton.Add_Click({ Show-Log })
$window.Add_KeyDown({
        param($s, $e)
        if ($e.Key -eq 'L' -and [Windows.Input.Keyboard]::Modifiers -eq 'Control') { Show-Log; $e.Handled = $true }
        if ($e.Key -eq 'F5' -and -not $script:Op) { Start-Diagnose; $e.Handled = $true }
        if ($e.Key -eq 'System' -and $e.SystemKey -eq 'G' -and [Windows.Input.Keyboard]::Modifiers -eq 'Alt') { Show-Page 'GPU'; $e.Handled = $true }  # Alt+G, as before
    })
$window.Add_Closing({
        param($s, $e)
        $op = $script:Op
        if (-not $op) { $script:Closing = $true; return }
        $e.Cancel = $true
        if ($op.Critical -or $op.CancelMode -eq 'none') {
            Show-Dialog -Heading 'Please wait' -Message ($op.Label + ' is changing your installation and cannot be interrupted. The window can be closed when it is finished.') | Out-Null
            return
        }
        $a = Show-Dialog -Heading 'Stop and close?' -Message ($op.Label + ' is running. It will be stopped safely: partial downloads are kept and resume next time.') -Ok 'Stop and close' -OkStyle 'Danger' -Cancel 'Keep running'
        if ($a.ok -and $script:Op) {
            if ($script:Op.Critical) { Show-Dialog -Heading 'Please wait' -Message 'A change of the Python environment has just started: the window closes when it is finished.' | Out-Null }
            $script:CloseWhenDone = $true
            Request-Cancel
        }
    })
$window.Add_Closed({
        $script:Closing = $true
        $timer.Stop()
        if ($script:LogWindow) { $script:LogWindow.Close() }
        Remove-Item -LiteralPath $State -Recurse -Force -ErrorAction SilentlyContinue  # this session's own temporary folder
    })
$window.Add_ContentRendered({ Start-Diagnose })
$app.Add_DispatcherUnhandledException({
        param($s, $e)
        Add-Log 'error' ('Window error: ' + $e.Exception.Message)
        Set-Status ('Window error: ' + $e.Exception.Message) 'Err'
        $e.Handled = $true
    })
Show-Page 'Overview'
Add-Log 'info' ('ComfyUI: ' + $Comfy)
Add-Log 'info' ('Python: ' + $Py + ' [' + $Kind + ']')
Add-Log 'info' ('Backups: ' + $BackupRoot)
Set-Status 'Starting...'
$timer.Start()

if ($env:NEXUSTOOLS_SETUP_TEST_HOOK) { . $env:NEXUSTOOLS_SETUP_TEST_HOOK }
$app.Run($window) | Out-Null
