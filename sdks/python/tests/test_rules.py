from uuid import uuid4

from squidex import (
    CreateRuleDto,
    FlowDefinitionDto,
    FlowStepDefinitionDto,
    ManualRuleTriggerDto,
    SquidexClient,
    WebhookFlowStepDto,
    WebhookMethod,
)


def test_should_create_and_fetch_rule(client: SquidexClient) -> None:
    step_id = str(uuid4())
    step = WebhookFlowStepDto(url="https://squidex.io", method=WebhookMethod.POST, payload="payload")
    flow = FlowDefinitionDto(initial_step_id=step_id, steps={step_id: FlowStepDefinitionDto(step=step)})

    created = client.rules.post_rule(CreateRuleDto(name="Webhook", trigger=ManualRuleTriggerDto(), flow=flow))
    rule = next(x for x in client.rules.get_rules().items if x.id == created.id)

    assert rule.name == "Webhook"
    assert isinstance(rule.trigger, ManualRuleTriggerDto)

    actual = rule.flow.steps[step_id].step
    assert isinstance(actual, WebhookFlowStepDto)
    assert actual.url == "https://squidex.io"
