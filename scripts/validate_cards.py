#!/usr/bin/env python3
"""校验 data/cards.json 的格式。CI 在每个 PR 上运行，本地也可以直接跑：

    python3 scripts/validate_cards.py data/cards.json
"""
import datetime
import json
import re
import sys

CARD_KEYS = {"id", "vendor", "vendorEn", "model", "arch", "projects"}
PROJECT_REQUIRED = {"name", "repo", "maintainers", "status", "summary", "scope"}
PROJECT_KEYS = PROJECT_REQUIRED | {"verifiedAt", "frameworks", "highlights", "links"}
STATUSES = {"verified", "wip"}

ID_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
REPO_RE = re.compile(r"^https://(github\.com|gitee\.com|gitcode\.com)/[\w.-]+/[\w.-]+/?$")
GH_USER_RE = re.compile(r"^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def main(path):
    errors = []

    def err(where, msg):
        errors.append(f"{where}: {msg}")

    def nonempty_str(v):
        return isinstance(v, str) and v.strip() != ""

    def str_list(v, where, field, required=False, max_len=None):
        if v is None:
            if required:
                err(where, f"缺少 {field}")
            return
        if not isinstance(v, list) or not all(nonempty_str(x) for x in v):
            err(where, f"{field} 必须是非空字符串列表")
            return
        if required and not v:
            err(where, f"{field} 至少写一项")
        if max_len and len(v) > max_len:
            err(where, f"{field} 最多 {max_len} 项（现在 {len(v)}）")

    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
    except (OSError, json.JSONDecodeError) as e:
        print(f"::error::{path} 无法解析：{e}")
        return 1

    cards = data.get("cards") if isinstance(data, dict) else None
    if not isinstance(cards, list) or not cards:
        print(f"::error::{path} 顶层必须是 {{\"cards\": [...]}}")
        return 1

    seen_ids = set()
    today = datetime.date.today()
    for i, c in enumerate(cards):
        where = f"cards[{i}]"
        if not isinstance(c, dict):
            err(where, "必须是对象")
            continue
        cid = c.get("id")
        where = f"卡 {cid!r}" if cid else where
        for k in sorted(set(c) - CARD_KEYS):
            err(where, f"未知字段 {k!r}（允许：{', '.join(sorted(CARD_KEYS))}）")
        for k in ("vendor", "vendorEn", "model", "arch"):
            if not nonempty_str(c.get(k)):
                err(where, f"缺少 {k}")
        if not isinstance(cid, str) or not ID_RE.match(cid):
            err(where, "id 只能用小写字母、数字和连字符，例如 mtt-s5000")
        elif cid in seen_ids:
            err(where, "id 重复")
        else:
            seen_ids.add(cid)

        projects = c.get("projects")
        if not isinstance(projects, list):
            err(where, "projects 必须是列表（还没有项目就写 []）")
            continue
        seen_repos = set()
        for j, p in enumerate(projects):
            pw = f"{where} / projects[{j}]"
            if not isinstance(p, dict):
                err(pw, "必须是对象")
                continue
            if nonempty_str(p.get("name")):
                pw = f"{where} / {p['name']}"
            for k in sorted(set(p) - PROJECT_KEYS):
                err(pw, f"未知字段 {k!r}（允许：{', '.join(sorted(PROJECT_KEYS))}）")
            for k in sorted(PROJECT_REQUIRED - set(p)):
                err(pw, f"缺少 {k}")

            repo = p.get("repo")
            if repo is not None:
                if not isinstance(repo, str) or not REPO_RE.match(repo):
                    err(pw, "repo 必须是 https://github.com/<owner>/<repo>（也接受 gitee.com / gitcode.com）")
                elif repo.rstrip("/").lower() in seen_repos:
                    err(pw, "同一张卡下 repo 重复")
                else:
                    seen_repos.add(repo.rstrip("/").lower())

            if "maintainers" in p:
                str_list(p.get("maintainers"), pw, "maintainers", required=True)
                for m in p.get("maintainers") or []:
                    if isinstance(m, str) and not GH_USER_RE.match(m):
                        err(pw, f"maintainers 里的 {m!r} 不是合法的 GitHub 用户名（不要带 @）")

            status = p.get("status")
            if status is not None and status not in STATUSES:
                err(pw, f"status 只能是 {' / '.join(sorted(STATUSES))}")
            va = p.get("verifiedAt")
            if status == "verified":
                if not isinstance(va, str) or not DATE_RE.match(va):
                    err(pw, "status 为 verified 时必须填 verifiedAt（YYYY-MM-DD）")
                else:
                    try:
                        d = datetime.date.fromisoformat(va)
                        if d > today + datetime.timedelta(days=1):
                            err(pw, "verifiedAt 不能是未来日期")
                    except ValueError:
                        err(pw, f"verifiedAt {va!r} 不是有效日期")
            elif va is not None:
                err(pw, "只有 verified 项目才写 verifiedAt")

            summary = p.get("summary")
            if summary is not None:
                if not nonempty_str(summary):
                    err(pw, "summary 不能为空")
                elif not 10 <= len(summary) <= 160:
                    err(pw, f"summary 写 10–160 字，说清这个项目负责什么（现在 {len(summary)} 字）")

            if "scope" in p:
                str_list(p.get("scope"), pw, "scope", required=True, max_len=10)
            str_list(p.get("frameworks"), pw, "frameworks", max_len=12)
            str_list(p.get("highlights"), pw, "highlights", max_len=8)

            links = p.get("links")
            if links is not None:
                if not isinstance(links, list):
                    err(pw, "links 必须是列表")
                else:
                    for k, l in enumerate(links):
                        if not (isinstance(l, dict) and set(l) == {"label", "url"}
                                and nonempty_str(l["label"]) and isinstance(l["url"], str)
                                and l["url"].startswith("https://")):
                            err(pw, f"links[{k}] 必须是 {{\"label\": ..., \"url\": \"https://...\"}}")

    n_projects = sum(len(c.get("projects") or []) for c in cards if isinstance(c, dict))
    if errors:
        for e in errors:
            print(f"::error::{e}")
        print(f"\n{len(errors)} 处问题，请按上面的提示修改 {path}。")
        return 1
    n_lit = sum(1 for c in cards if any(p.get("status") == "verified" for p in c.get("projects") or []))
    print(f"OK：{len(cards)} 张卡，{n_projects} 个项目，{n_lit} 张已点亮。")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "data/cards.json"))
