---
title: "12 steps to get started with Mobile DevOps"
date: "2016-06-29T13:46:11+00:00"
updated: "2021-10-14T10:33:10+01:00"
slug: "12-steps-to-get-started-mobile-devops-xamarin-hockeyapp"
wpId: 1034
wpGuid: "https://mkaufmannblog.wordpress.com/?p=1034"
author: "Michael (Mike) Kaufmann"
lang: "en"
categories: ["alm","cloud","devops","tfs","visual-studio","vsts","xamarin"]
tags: ["devops","hockeyapp","mobile","testcloud","xamarin"]
excerpt: "I prepared my mobile DevOps demo for our roadshow yesterday. I created an end to end scenario with Xamarin, Visual Studio Team Services (VSTS), the Xamarin test cloud and HockeyApp. I was pretty…"
cover: "/wp-content/uploads/2016/06/devops.png"
---
I prepared my mobile DevOps demo for our roadshow yesterday. I created an end to end scenario with Xamarin, Visual Studio Team Services (VSTS), the Xamarin test cloud and HockeyApp. I was pretty impressed that it only took me a few hours to get everything running. But there were some pitfalls – so here is a step by step guide to get you up and running in a few hours.

# 1\. Install Xamarin

If you haven’t installed Xamarin yet you can do it with the Visual Studio installer. Open Programs and Features, select Visual Studio Enterprise 2015, click change and select modify.

Under Cross Platform Mobile Development select C#/.Net (Xamarin v4.1.0). This will automatically activate some other features like Android SDK.

[![Install Xamarin 4.1](/wp-content/uploads/2016/06/image_thumb.png "Install Xamarin 4.1")](/wp-content/uploads/2016/06/image.png)

# 2\. Create your Xamarin project in Visual Studio

Create a new solution in your VSTS repository of the type Blank App (Native Portable).

[![Create Xamarin Project](/wp-content/uploads/2016/06/image_thumb1.png "Create Xamarin Project")](/wp-content/uploads/2016/06/image1.png)

This will create four projects: a portable library that is referenced in all other projects, one project for iOS, one project for android and one project for windows phone.

If you hit F5 an Android emulator should come up and display the sample code (an app with a button that counts the clicks on it).

[![Android emulator](/wp-content/uploads/2016/06/image_thumb2.png "Android emulator")](/wp-content/uploads/2016/06/image2.png)

# 3\. Add UITests

To use the Xamarin Test Cloud you have to add UI tests to your project. Add a new project of the type “UI Test App”.

[![image](/wp-content/uploads/2016/06/image_thumb3.png "image")](/wp-content/uploads/2016/06/image3.png)

In the class “AppInitializer” add the relative path to the apk package.

[![image](/wp-content/uploads/2016/06/image_thumb4.png "image")](/wp-content/uploads/2016/06/image4.png)

Now add a new test that clicks the button and verifies that the text is updated correctly. Note that I’ve added a screenshot to the test after clicking the button.

```csharp
[Test]
public void ClickButton()
{
app.Tap(x => x.Button("myButton"));

app.Screenshot("Tab Button");

var result = app.Query(x => x.Button("myButton").Text("1 clicks!"));

Assert.IsTrue(result.Any(), "The expected text was not found.");
}
```

# 4\. Create keystore file

To use the HockeyApp for distribution it is required to sign the package in the build. To sign the package we have to add a keystore to the project. Open a command prompt and navigate to your solution folder. Expand the %PATH% to include your version of the JRE. Start keytool with the following arguments:

```bash
$ set path=%path%;C:\Program Files (x86)\Java\jre1.8.0_45\bin
$ keytool -genkey -v -keystore my-release-key.keystore -sigalg SHA1withDSA -keyalg DSA -keysize 1024
```

Enter the passwords and data that is needed for the certificate. After the keystore was execute the following command:

```bash
$ keytool -keystore .\my-release-key.keystore -list -v
```

Note the alias for later user.

Add the keystore to your repository and commit and push all your changes to your Visual Studio Team Services project.

# 5\. Create your team build

If you don’t have a [Xamarin](https://www.xamarin.com/ "Xamarin") account yet, then sign up for it now. You will need the email and password during the build creation.

Open your project in VSTS and create a new build from the Xamarin.Android template.

[![Create Xamarin.Android build](/wp-content/uploads/2016/06/image_thumb5.png "Create Xamarin.Android build")](/wp-content/uploads/2016/06/image5.png)

Go to the variables tab and add some variables:

-   XAccount: the Xamarin Account email
-   XPass: the Xamarin Account password
-   KeyPass: password key for key (see step 4)
-   optional: key store password if different (see step 4)
-   KeyAlias: alias for key (see step 4)

[![Add variables to the build](/wp-content/uploads/2016/06/image_thumb6.png "Add variables to the build")](/wp-content/uploads/2016/06/image6.png)

For the “Activate Xamarin license” and “Deactivate Xamarin license” tasks set the email and password to $(XAccount) and $(XPassword).

Add a “Copy file task” before the signing task and copy the keystore to the binaries directory.

[![Copy file task](/wp-content/uploads/2016/06/image_thumb7.png "Copy file task")](/wp-content/uploads/2016/06/image7.png)

Enable Jarsigning and Zipalign in the “Signing and aligning APK file(s)” task. Note that the path to the keystore contains the project name – depending on the copy file task and your project structure! I’ve used the same password for the keystore and the key. If you have different passwords you have to use the corresponding variable here.

[![Enable Jarsigning and Zipalign](/wp-content/uploads/2016/06/image_thumb8.png "Enable Jarsigning and Zipalign")](/wp-content/uploads/2016/06/image8.png)

Log in to [https://testcloud.xamarin.com](https://testcloud.xamarin.com "https://testcloud.xamarin.com") and get the API key for your team.

[![Get Xamarin Test Cloud API Key](/wp-content/uploads/2016/06/image_thumb9.png "Get Xamarin Test Cloud API Key")](/wp-content/uploads/2016/06/image9.png)

Create a new test run.

[![New test run](/wp-content/uploads/2016/06/image_thumb10.png "New test run")](/wp-content/uploads/2016/06/image10.png)

Select the devices that you want to run the tests on and follow the wizard to the last page. You only need the devices string. Copy the string and cancel the wizard.

[![Get devices string](/wp-content/uploads/2016/06/image_thumb11.png "Get devices string")](/wp-content/uploads/2016/06/image11.png)

Go back to your build and enter the data gathered (API key, device string) in the Xamarin Test Cloud task.

[![Enter values in xamarin test cloud task](/wp-content/uploads/2016/06/image_thumb12.png "Enter values in xamarin test cloud task")](/wp-content/uploads/2016/06/image12.png)

The see the test output in the build results you have to add a publish test results task to the build.

[![image](/wp-content/uploads/2016/06/image_thumb13.png "image")](/wp-content/uploads/2016/06/image13.png)

Publish the results directory ($(build.binariesdirectory)\\$(build.configuration)) to the drop artifact.

[![Publish artifacts](/wp-content/uploads/2016/06/image_thumb14.png "Publish artifacts")](/wp-content/uploads/2016/06/image14.png)

Run the build and verify that everything works as expected.

# 6\. Link HockeyApp to you VSTS project

Login to [https://rink.hockeyapp.net](https://rink.hockeyapp.net "https://rink.hockeyapp.net") and create a API token with full access. You find this under “Account Settings” / “API Tokens”.

[![Get API Token in HockeyApp](/wp-content/uploads/2016/06/image_thumb15.png "Get API Token in HockeyApp")](/wp-content/uploads/2016/06/image15.png)

Go to the settings of your VSTS team project and create a new service endpoint with the API key you just created.

[![Set HockeyApp Service in VSTS ](/wp-content/uploads/2016/06/image_thumb16.png "Set HockeyApp Service in VSTS ")](/wp-content/uploads/2016/06/image16.png)

# 7\. Create a release definition

Create an empty release definition. Enable continuous deployment and keep the rest of the default values in wizard.

[![Create a release definition](/wp-content/uploads/2016/06/image_thumb17.png "Create a release definition")](/wp-content/uploads/2016/06/image17.png)

Link your build to the release definition.

[![Link build output to the release](/wp-content/uploads/2016/06/image_thumb18.png "Link build output to the release")](/wp-content/uploads/2016/06/image18.png)

Add an environment and add a HockeyApp task. Select the service endpoint from step 6 and browse to your .apk file from the build output. Select if you want to notify users or make the release mandatory.

[![Add environment and HockeyApp task](/wp-content/uploads/2016/06/image_thumb19.png "Add environment and HockeyApp task")](/wp-content/uploads/2016/06/image19.png)

Deploy the latest build with the release definition to create the app in HockeyApp.

# 8\. Install Hockey App on your Android phone

Allow installation of apps on your Android phone. You can enable this in Settings –> Security –> Allow unknown sources. Now install the app. The app is not in the store – you have to install it from [HockeyApp web site](https://www.hockeyapp.net/apps/ "https://www.hockeyapp.net/apps/").

Launch the app and sign in with your credentials. You should now see your app. Install and run it on your phone.

# 9\. Enable Crash and Update Reporting in your Project

To enable crash reporting and update notification we have to add some code to the project. Before we do this we have to log in to the HockeyApp web site and get the app id that was automatically generated during your release.

[![Get HockeyApp App Id](/wp-content/uploads/2016/06/image_thumb20.png "Get HockeyApp App Id")](/wp-content/uploads/2016/06/image20.png)

Now open your solution and add the nuget HockeySDK.Xamarin to your Android project. Register the app with the CrashManager and UpdateManager.

```csharp
[Activity (Label = "DemoApp1.Droid", MainLauncher = true, Icon = "@drawable/Icon")]
public class MainActivity : Activity
{
int count = 1;

protected override void OnCreate (Bundle bundle)
{
base.OnCreate (bundle);

// ...

CrashManager.Register(this, "<app id>");
UpdateManager.Register(this, "<app id>");
}

protected override void OnPause()
{
base.OnPause();

UpdateManager.Unregister();
}

protected override void OnDestroy()
{
base.OnDestroy();

UpdateManager.Unregister();
}
}
```

# 10\. Enable VSTS Integration in HockeyApp

To receive feedback and crash reports in VSTS we have to enable the integration in HockeyApp. You enable this under Manage App / Visual Studio Team Services.

[![Enbale VSTS integration in HockeyApp](/wp-content/uploads/2016/06/image_thumb21.png "Enbale VSTS integration in HockeyApp")](/wp-content/uploads/2016/06/image21.png)

# 11\. Enable Feedback

To allow the user to send feedback we have to add a new button. Add a feedback button in Main.axml. Add the caption to Strings.xml.

[![Add feedback button](/wp-content/uploads/2016/06/image_thumb22.png "Add feedback button")](/wp-content/uploads/2016/06/image22.png)

Register the app with the FeedbackManager and add a delegate to the click event of the button that calls the ShowFeedbackActivity method of the FeedbackManager.

```csharp
Button feedbackButton = FindViewById<Button>(Resource.Id.myFeedbackButton);

feedbackButton.Click += delegate
{
FeedbackManager.ShowFeedbackActivity(ApplicationContext);
};

FeedbackManager.Register(this, "<app id>");
```

# 12\. End to end test

Everything should be ready at this point and you can start an end 2 end test. Add a “bug” to MainActivity.cs that crashes the app if you click the button 5 times.

```csharp
button.Click += delegate
{

if (count == 5)
throw new InvalidOperationException("This is a bug that crashes the application.");

button.Text = string.Format("{0} clicks!", count++);
};
```

Also update the version number to see if the update notification works.

[![Update app version](/wp-content/uploads/2016/06/image_thumb23.png "Update app version")](/wp-content/uploads/2016/06/image23.png)

If your build is set to continuous integration it is automatically triggered. The build runs the UI tests in the cloud and displays the test result in your build overview.

[![Build with xamarin test results](/wp-content/uploads/2016/06/image_thumb24.png "Build with xamarin test results")](/wp-content/uploads/2016/06/image24.png)

Go to [https://testcloud.xamarin.com](https://testcloud.xamarin.com "https://testcloud.xamarin.com") and open your app. You can see more details here including the screenshots of your app that you added to the tests.

[![Xamarin Test Cloud Result Overview](/wp-content/uploads/2016/06/image_thumb25.png "Xamarin Test Cloud Result Overview")](/wp-content/uploads/2016/06/image25.png)

[![Xamarin Test Cloud Result Screenshots](/wp-content/uploads/2016/06/image_thumb26.png "Xamarin Test Cloud Result Screenshots")](/wp-content/uploads/2016/06/image26.png)

If your release was set to continuous deployment your app was automatically deployed to your first environment using the hockey app. Launch the app on your phone. It should automatically detect the update. Install the update.

[![Update app](/wp-content/uploads/2016/06/image_thumb27.png "Update app")](/wp-content/uploads/2016/06/image27.png)

Now crash the app by click the first button 5 times. If you start the app again you can send the crash report to hockey app.

[![Send crash report](/wp-content/uploads/2016/06/screenshot_20160629-100235_thumb.png "Send crash report")](/wp-content/uploads/2016/06/screenshot_20160629-100235.png)

The crash report is automatically added as a bug to your team project.

[![Bug for crash in VSTS](/wp-content/uploads/2016/06/image_thumb28.png "Bug for crash in VSTS")](/wp-content/uploads/2016/06/image28.png)

Now push the “Send Feedback button” and fill out all the required fields in the form.

[![Screenshot\_20160629-104229](/wp-content/uploads/2016/06/screenshot_20160629-104229_thumb.png "Screenshot_20160629-104229")](/wp-content/uploads/2016/06/screenshot_20160629-104229.png)

The feedback will be added to VSTS as a task.

[![Feedback task in VSTS](/wp-content/uploads/2016/06/image_thumb29.png "Feedback task in VSTS")](/wp-content/uploads/2016/06/image29.png)

# Conclusion

I was really impressed how easy it was to get the complete mobile DevOps lifecycle implemented. I hope this gives you a good start up if you want to start to play around with mobile DevOps and continuous deployment of cross platform apps. If you have problems with some steps just leave me a comment and I will try to help.
