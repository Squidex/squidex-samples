// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using System.Globalization;
using Newtonsoft.Json.Linq;
using Squidex.CLI.Commands.Implementation.Utils;
using Squidex.ClientLibrary;

namespace Squidex.CLI.Commands.Implementation.Sync.Rules;

internal static class Extensions
{
    public static UpdateExtendableRuleDto ToUpdate(this RuleModel model)
    {
        var result = SimpleMapper.Map(model, new UpdateExtendableRuleDto(), CultureInfo.InvariantCulture);

        result.Action = model.Action;

        return result;
    }

    public static CreateExtendableRuleDto ToCreate(this RuleModel model)
    {
        var result = SimpleMapper.Map(model, new CreateExtendableRuleDto(), CultureInfo.InvariantCulture);

        result.Action = model.Action;

        return result;
    }

    public static string TypeName(this RuleTriggerDto trigger)
    {
        const string Suffix = "RuleTriggerDto";

        var name = trigger.GetType().Name;

        if (name.EndsWith(Suffix, StringComparison.OrdinalIgnoreCase))
        {
            name = name[..^Suffix.Length];
        }

        return name;
    }

    public static string ActionName(this RuleModel model)
    {
        if (model.Flow?["steps"] is JObject steps)
        {
            return string.Join(", ", steps.PropertyValues().Select(x => x.SelectToken("step.stepType")));
        }

        return model.Action?.GetValueOrDefault("actionType")?.ToString() ?? string.Empty;
    }
}
