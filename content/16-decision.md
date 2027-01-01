The steps are short: cut into windows, compute features, scale them, train, test. The mistake is nearly always in how the test was set up.

Windows cut from one recording look alike. They share the sensor position, the person, the day, the speed. If neighbours from the same recording land in both training and test, the model can recognise the **recording** and never learn the class. The score is then excellent, and it means little for a new machine or a new patient.

[lab:leak]

The rule is to **split by whatever will be new in use**. New patients: split by patient. New machines: split by machine. Overlapping windows never go to both sides. Scaling, choice of features and tuning all happen inside the training part.

Then report more than one number: the score per class, the spread over repeated splits, and how well a trivial model does on the same split.

> **Worked example.** 5 classes, 1 recording each, 200 overlapping windows per recording. A random split can give 99 %. With one recording per class there is **no** split by recording, so this data cannot show whether the model would work on a new one. More recordings are needed, not more windows.

<details><summary>Check yourself: 95 % of the windows are healthy and a model reaches 95 % accuracy. Is it good?</summary>

A model that always says "healthy" does the same. Look at recall for the faulty class, the F1 score, or balanced accuracy, which is 50 % here.
</details>

[code:16_decision]
