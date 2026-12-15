---
title: "Import von Profilbildern aus einem Fileshare direkt in den SharePoint"
date: "2014-05-23T15:08:29+00:00"
updated: "2014-05-23T15:20:08+00:00"
slug: "import-von-profilbildern-aus-einem-fileshare-direkt-in-den-sharepoint"
wpId: 432
wpGuid: "https://mkaufmannblog.wordpress.com/?p=432"
author: "Michael (Mike) Kaufmann"
lang: "de"
categories: ["development","powershell","sharepoint"]
tags: ["powershell","sharepoint"]
excerpt: "Normalerweise ist der übliche Weg die Profilbilder direkt über das AD in den SharePoint zu snychronisieren: In manchen fällen ist das aber nicht möglich, da die Bilder nicht im AD vorgehalten werden…"
---
Normalerweise ist der übliche Weg die Profilbilder direkt über das AD in den SharePoint zu snychronisieren:

[![image](/wp-content/uploads/2014/05/image_thumb.png "image")](/wp-content/uploads/2014/05/image.png)

In manchen fällen ist das aber nicht möglich, da die Bilder nicht im AD vorgehalten werden sollen. In diesem Fall muss der Import dazu also direkt erfolgen:

[![image](/wp-content/uploads/2014/05/image_thumb1.png "image")](/wp-content/uploads/2014/05/image1.png)

Bei einem Kunden ist der Fileshare sogar das führende System. Es wird also eine Synchronisation zwischen dem Fileshare und SharePoint benötigt. Das Passende Skript kann im Skript-Galerie heruntergeladen werden:

[http://gallery.technet.microsoft.com/scriptcenter/Sync-profile-pictures-from-c6d7608a](http://gallery.technet.microsoft.com/scriptcenter/Sync-profile-pictures-from-c6d7608a "http://gallery.technet.microsoft.com/scriptcenter/Sync-profile-pictures-from-c6d7608a")

Das Skript wird wie folgt aufgerufen:

```bash
Import-ProfileImage.ps1 [-path] &lt;Object&gt; [-url] &lt;Object&gt; [[-userProfilePropertyName] &lt;Object&gt;] [[-userProfilePropertyFormatString] &lt;Object&gt;] [-WhatIf] [-Confirm] [&lt;CommonParameters&gt;]
```

Folgende Parameter werden verwendet:

-   \-path: Der Pfad zu dem Fileshare
-   \-url: Die URL des MySite-Hosts
-   \-userProfilePropertyName: Der Name der Eigenschaft des Profils, aus der sich der Dateiname des Bilds ergibt
-   \-userProfilePropertyFormatString: Die Formatierung, die mit der Eigenschaft den Dateinamen des Bilds ergibt (z.B. {0}.jpg).

Das Skript unterstützt auch die Parameter –verbose, –whatif, –confirm und –debug

Wichtig ist, dass der Benutzer genug rechte hat. Er muss Administrator der User Profile Service Application sein. Außerdem benötigt er Besitzerrechte auf der Inhaltsdatenbank des MySite-Hosts (z.B. also der Farm-Admin).

Hier das ganze Skript:

```powershell
[CmdletBinding(SupportsShouldProcess=$True, ConfirmImpact=&quot;Medium&quot;)]
param(
    [Parameter(Mandatory=$true, Position=0, HelpMessage=&quot;The UNC path to the folder that contains the images.&quot;)]
    [ValidatePattern(&quot;^\\\\.*$&quot;)]
    $path,

    [Parameter(Mandatory=$true, Position=1, HelpMessage=&quot;The url of the mysite host.&quot;)]
    [ValidatePattern(&quot;\b(https?)://.*&quot;)]
    $url,

    [Parameter(Mandatory=$false, Position=2, HelpMessage=&quot;The name of the property that contains the key for the images.&quot;)]
    $userProfilePropertyName = &quot;EmployeeId&quot;,

    [Parameter(Mandatory=$false, Position=3, HelpMessage=&quot;The format that is applied to the property that contains the key for the images to construct the image file name.&quot;)]
    $userProfilePropertyFormatString = &quot;{0:D8}.jpg&quot;
	)

BEGIN {
    #Load SPSnapin and assemblies...
    $ver = $host | select version
    if ($ver.Version.Major -gt 1) {$host.Runspace.ThreadOptions = &quot;ReuseThread&quot;}
    if ((Get-PSSnapin &quot;Microsoft.SharePoint.PowerShell&quot; -ErrorAction SilentlyContinue) -eq $null) {
        Add-PSSnapin &quot;Microsoft.SharePoint.PowerShell&quot;;
    }

    [void][System.Reflection.Assembly]::Load(&quot;Microsoft.SharePoint, Version=15.0.0.0, Culture=neutral, PublicKeyToken=71e9bce111e9429c&quot;)
    if ([Reflection.Assembly]::LoadWithPartialName(&quot;Microsoft.Office.Server&quot;) -eq $null)	{ throw &quot;The assembly 'Microsoft.Office.Server' could not be loaded.&quot; }
    if ([Reflection.Assembly]::LoadWithPartialName(&quot;System.Drawing&quot;) -eq $null)	{ throw &quot;The assembly 'System.Drawing' could not be loaded.&quot; }

    #Validate parameters...
    if (-not (Test-Path $path)){
        Write-Error &quot;The path '$path' is not valid or accassable.&quot;
        exit
    }
    Write-Verbose &quot;Path '$path' verified...&quot;
    Get-SPSite $url | Out-Null
    Write-Verbose &quot;Url '$url' verified...&quot;
    Write-Verbose &quot;Begin import of images from '$path' to '$url'...&quot;
    $gc = Start-SPAssignment
    try{ Start-Transcript -path .\Import.log -append -ErrorAction Ignore }catch{}
}

PROCESS {

    # The sizes for thumbnail photos
    [int]$largeThumbnailSize = 300
    [int]$mediumThumbnailSize = 72
    [int]$smallThumbnailSize = 48

    # User photos folder in my site host
    $profilePictureFolder = &quot;User%20Photos/Profile%20Pictures&quot;

    # PictureUrl PropertyName
    $profilePictureUrlPropertyName = &quot;PictureUrl&quot;

    # Creates the thumbnails and upload them to SharePoint
    function Create-Thumbnail{
        param([System.Drawing.Bitmap]$original, [int]$idealWidth, [int]$idealHeight, [Microsoft.SharePoint.SPFolder]$folder, [string]$fileName)

        [int]$width = $original.Width
	    [int]$height = $original.Height

		if ($width -gt 0 -and $height -gt 0)
		{
			$y = 0
			$x = 0
			$num = 0.35
			$num2 = 0.5
			[int]$width2 = 0
			[int]$height2 = 0

			if (($idealWidth -eq $largeThumbnailSize -and $idealHeight -eq $largeThumbnailSize -and $width -lt $idealWidth -and $height -lt $idealHeight) -or ($width -eq $idealWidth -and $height -eq $idealHeight)){
				$width2 = ($idealWidth = $width)
				$height2 = ($idealHeight = $height)
				$x = ($y = 0)
			}else{
				if ($idealWidth -eq $largeThumbnailSize -and $idealHeight -eq $largeThumbnailSize) {
					[double]$num3 = [double]$width / [double]$height
					[double]$num4 = [double]$idealWidth / [double]$idealHeight
					if ($num3 -lt $num4) {
						$idealWidth = [int][Math]::Round([double]$idealWidth * $num3)
					}else{
						$idealHeight = [int][Math]::Round([double]$idealHeight / $num3)
					}
					$x = ($y = 0)
					$width2 = $width
					$height2 = $height
				}else{
					if ($width -lt $height){
						$y = [int]([double]($height - $width) * $num)
						$height2 = $width
						$width2 = $width
					}else{
						$x = [int]([double]($width - $height) * $num2)
						$height2 = $height
						$width2 = $height
					}
				}
			}

            $bitmap = New-Object &quot;Drawing.Bitmap&quot; -ArgumentList @($idealWidth, $idealHeight, [Drawing.Imaging.PixelFormat]::Format32bppArgb)
            $graphics = [Drawing.Graphics]::FromImage($bitmap)

			$destRect = New-Object &quot;Drawing.Rectangle&quot; -ArgumentList @(0, 0, $idealWidth, $idealHeight)
			$srcRect = New-Object &quot;Drawing.Rectangle&quot; -ArgumentList @($x, $y, $width2, $height2)
			$graphics.CompositingMode = [Drawing.Drawing2D.CompositingMode]::SourceCopy
			$graphics.CompositingQuality = [Drawing.Drawing2D.CompositingQuality]::HighQuality
			$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
			$graphics.DrawImage($original, $destRect, $srcRect, [Drawing.GraphicsUnit]::Pixel)

            $stream = new-object &quot;IO.MemoryStream&quot;
            $bitmap.Save($stream, [Drawing.Imaging.ImageFormat]::Jpeg)

			$stream.Position = 0L
			$file = $folder.Files.Add($fileName, $stream, $true)

			$stream.Close()
            $graphics.Dispose()
            $bitmap.Dispose()

		}
	}

    # Remove the domain from the accountname
    function Create-FileBaseName{
        param([string]$accountName)

        $split = $accountName.LastIndexOf('\')
        return $accountName.Substring($split, $accountName.Length - $split).TrimStart('\')
    }

    # Delete a file from SharePoint
    function Delete-SPFile{
        param([Microsoft.SharePoint.SPWeb]$web, [string]$url)

        $file = $web.GetFile($url)
        if ($file.Exists){
            $file.Delete()
        }
    }

    $site = $gc | Get-SPSite $url
    $ctx = [Microsoft.Office.Server.ServerContext]::GetContext($site);
    $upm = New-Object &quot;Microsoft.Office.Server.UserProfiles.UserProfileManager&quot; -ArgumentList $ctx

    $web = $site.OpenWeb()
	$picFolder = $web.GetFolder($profilePictureFolder)
    $lastImport = (get-date).AddDays(-1)

    $picFolder.Url
    if (-not $picFolder.Exists){
        throw &quot;The folder for uploading Images does not exist or is not accassable.&quot;
        exit
    }

    $userProfiles = $upm.GetEnumerator()

    $userProfiles | %{
        Write-Verbose &quot;Begin processing file '$($_.AccountName)' at '$(get-date -displayhint Time -Format &quot;HH:mm:ss&quot;)'...&quot;

        [int]$employeeId = $_.get_Item($userProfilePropertyName).Value

        Write-Verbose &quot;EmployeeID: $employeeId&quot;

        $imgFileName = $userProfilePropertyFormatString -f $employeeId
        $imgPath = Join-Path $path $imgFileName
        $skip = $false
        if (-not (Test-Path $imgPath)){

            # Check if the user has a foto in sharepoint and remove it
            if ($_.get_Item($profilePictureUrlPropertyName).Value){
                $imgUrl = $_.get_Item($profilePictureUrlPropertyName).Value
                Write-Host &quot;Image '$imgPath' does not exist. Delete all images in SharePoint and reset Profile.&quot;
                if ($PSCmdlet.ShouldProcess(&quot;SPFile '$imgUrl'&quot;, &quot;Delete&quot;)){
                    Delete-SPFile $web $imgUrl
                }
                if ($PSCmdlet.ShouldProcess(&quot;SPFile '$($imgUrl.Replace(&quot;_MThumb.jpg&quot;, &quot;_SThumb.jpg&quot;))'&quot;, &quot;Delete&quot;)){
                    Delete-SPFile $web $imgUrl.Replace(&quot;_MThumb.jpg&quot;, &quot;_SThumb.jpg&quot;)
                }
                if ($PSCmdlet.ShouldProcess(&quot;SPFile '$($imgUrl.Replace(&quot;_MThumb.jpg&quot;, &quot;_LThumb.jpg&quot;))'&quot;, &quot;Delete&quot;)){
                    Delete-SPFile $web $imgUrl.Replace(&quot;_MThumb.jpg&quot;, &quot;_LThumb.jpg&quot;)
                }

                if ($PSCmdlet.ShouldProcess(&quot;Update&quot;, &quot;Property 'PictureUrl' in Profile '$($_.AccountName)'&quot;)){
                    $_.get_Item($profilePictureUrlPropertyName).Value = $null
				    $_.Commit()
                }
            }else{
                Write-Host &quot;Image '$imgPath' does not exist. Skip user.&quot;
            }

        }else{
            # Get Image
            $img = Get-Item $imgPath

            #check if user already has a image...
            if ($_.get_Item($profilePictureUrlPropertyName).Value){
                $lastWriteTime = $img.LastWriteTime

                if (($lastWriteTime -lt $lastImport)){
                    Write-Debug &quot;The image was modified the last time at '$lastwriteTime'. Skip Profile...&quot;
                    $skip = $true
                }else{
                    Write-Debug &quot;The image was modified the last time at '$lastwriteTime'. Upload new image...&quot;
                }
            }

            if (-not $skip){
                if ($PSCmdlet.ShouldProcess(&quot;Image '$imgPath' to '$($picFolder.Url)'&quot;, &quot;Upload&quot;)){

                    $fileStream = $img.OpenRead()
                    $contents = new-object byte[] $fileStream.Length
                    $readBytes = $fileStream.Read($contents, 0, [int]$fileStream.Length)

                    Write-Debug &quot;$readBytes bytes read.&quot;

                    $bitmap = New-Object &quot;Drawing.Bitmap&quot; -ArgumentList @($fileStream, $true)

                    $accountBaseName = Create-FileBaseName $_.AccountName
                    Create-Thumbnail $bitmap $largeThumbnailSize $largeThumbnailSize $picFolder &quot;$($accountBaseName)_LThumb.jpg&quot;
                    Create-Thumbnail $bitmap $mediumThumbnailSize $mediumThumbnailSize $picFolder &quot;$($accountBaseName)_MThumb.jpg&quot;
                    Create-Thumbnail $bitmap $smallThumbnailSize  $smallThumbnailSize $picFolder &quot;$($accountBaseName)_SThumb.jpg&quot;

                    $bitmap.Dispose()
                    $fileStream.Close()
                }

                if ($PSCmdlet.ShouldProcess(&quot;Property 'PictureUrl' in Profile '$($_.AccountName)'&quot;, &quot;Update&quot;)){
                    $pictureUrl = &quot;{0}/{1}/{2}_MThumb.jpg&quot; -f $picFolder.ParentWeb.Site.Url, $picFolder.Url,$accountBaseName
                    Write-Debug &quot;PictureUrl: $pictureUrl&quot;
				    $_.get_Item($profilePictureUrlPropertyName).Value = $pictureUrl
				    $_.Commit()
                }

                Write-Host &quot;Uploaded image '$imgPath' and updated profile '$($_.AccountName)'.&quot;
            }

        }
        Write-Verbose &quot;End processing file '$($_.AccountName)' at '$(get-date -displayhint Time -Format &quot;HH:mm:ss&quot;)'...&quot;
    }
}

END {
    Write-Verbose &quot;End-Import of Images from '$path' to '$url'...&quot;
    try{ Stop-Transcrip }catch{}
    Stop-SPAssignment $gc
}
```

Zu bemerken ist ev. noch das vorgehen. Die Dateien werden direkt vom Skript in die Thumbnails mit den drei Größen umgewandelt und hochgeladen.

Damit die Synchronisation funktioniert, sollte das Skript als geplanter Task jeden Tag ausgeführt werden. Der geplante Task sollte mit erhöhten Privilegien laufen.

[![image](/wp-content/uploads/2014/05/image_thumb2.png "image")](/wp-content/uploads/2014/05/image2.png)

Das das Aufrufen eines Skriptes mit Parametern in einem geplanten Task ja nicht immer so trivial ist, hier noch die Anleitung. Folgende Parameter müssen für die Activity eingegeben werden:

Program/script: **%SystemRoot%\\system32\\WindowsPowerShell\\v1.0\\powershell.exe**

Add arguments (optional): **\-Command “& c:\\scripts\\Import-ProfileImage.ps1 –path \<p> –url \<url> –userProfilePropertyName \<name> –userProfilePropertyFormatString \<format>”**

Start in: **C:\\scripts**

C:\\Scripts ist natürlich nur ein Beispiel. Das Skript kann an jedem beliebigen Ort liegen.

[![image](/wp-content/uploads/2014/05/image_thumb3.png "image")](/wp-content/uploads/2014/05/image3.png)
