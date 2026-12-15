<?php

/**
 * ajax_comment后的回调函数，以及自定义的comment回调显示函数。
 * 自定义comment回调的原因是看原版显示格式不顺眼。
 * 本文件原型来自大发提供的do.php，有大幅度增删改。原始URL：https://fatesinger.com/59
 * @package sketchy
 */

//追加回调入口
add_action('wp_ajax_nopriv_ajax_comment', 'ajax_comment_callback');
add_action('wp_ajax_ajax_comment', 'ajax_comment_callback');

/**
 * @brief       提交评论，对出错信息进行封装
 * @return      object
 * @since       2.3
 * @version     9.7     2026-12-11  增加回复未验证评论的提示信息
 * @date        2026-12-11
 */
function sketchy_newcomment( ) {
    //$has_link = preg_match('~https?://|www\.|(?:[a-z0-9-]+\.)+[a-z]{2,}(?:/|\b)~i', $content);
    $comment = wp_handle_comment_submission( wp_unslash( $_POST ) );
    if ( is_wp_error( $comment ) ) {
        $code = $comment->get_error_code();
        $err_str = "异常评论";
        if ( ! empty( $code ) ) {
            switch($code) {
                case 'comment_id_not_found':
                    $err_str = "评论不存在!";
                break;
                case 'comment_closed':
                    $err_str = "评论已关闭!";
                break;
                case 'comment_on_trash':
                    $err_str = "评论已被移至垃圾箱!";
                break;
                case 'comment_on_draft':
                    $err_str = "该文章无权限评论!";
                break;
                case 'comment_on_password_protected':
                    $err_str = "该文章已被保护!";
                break;
                case 'not_logged_in':
                    $err_str = "对不起，评论前需登录!";
                break;
                case 'comment_author_column_length':
                    $err_str = "提交失败，昵称超长!";
                break;
                case 'comment_author_email_column_length':
                    $err_str = "提交失败，邮箱超长!";
                break;
                case 'comment_author_url_column_length':
                    $err_str = "提交失败，网址超长!";
                break;
                case 'comment_content_column_length':
                    $err_str = "提交失败，评论内容超长!";
                break;
                case 'require_name_email':
                    $err_str = "对不起，昵称和邮箱不可为空!";
                break;
                case 'require_valid_email':
                    $err_str = "请输入正确的邮箱格式!";
                break;
                case 'require_valid_comment':
                    $err_str = "对不起，评论内容不可为空!";
                break;
                case 'comment_save_error':
                    $err_str = "异常，评论保存失败!";
                break;
                case 'comment_flood':
                    $err_str = "评论太频繁了，慢一点老铁!";
                break;
                case 'comment_duplicate':
                    $err_str = "检测到重复评论!";
                break;
                case 'comment_reply_to_unapproved_comment':
                    $err_str = "无法评论未验证评论!";
                break;
                default:
                break;
            }
        } 
        ajax_comment_err($err_str);
        exit;
    } 
    $user = wp_get_current_user();
    do_action( 'set_comment_cookies', $comment, $user );
    $GLOBALS['comment'] = $comment;
	return $comment;
}

/**
 * @brief 留言的回调显示
 * @param       object $comment
 * @return      void
 * @since       2.3
 * @version     9.7  2026-12-11     去掉网址显示，修改提示词。配合apip关于评论者@回复需要验证功能
 * @date        2026-12-11
 */
function sketchy_additional_comment_show( $comment ) {
    $success = 0;
    $mention = "";
    if ( '0' == $comment->comment_approved ) {
        $success = 20;
        $mention = "</br><p>评论待审核。</p>";
    }
    $spam_email = APIP_RUBBISH_EMAIL??'2b@pewae.com';
    if ($comment->comment_author_email == $spam_email) {
        $success = 10;
        $mention = "</br><p><b>さよなら。</b></p>";
    }

    $body = sprintf('<li %s><article class="comment-body"><footer class="comment-meta"><div class="comment-author vcard">%s</div><div class="comment-metadata"></span><b class="fn">%s</b><time datetime="%s">刚刚</time></div></footer><div class="comment-content">%s%s</div></article></li>', 
                    comment_class('', null, null, false),
                    sketchy_get_ziface($comment) ,
                    $comment->comment_author,
                    $comment->comment_date,
                    $comment->comment_content,
                    $mention
                );
    $resp['result']=$success;
    $resp['body']=$body;
    wp_send_json($resp) ;
	?>
    
	<?php
    /*
    if ($success===20) {
        ajax_comment_err("评论审核中...");
    }
    */
}

/**
 * @brief 评论提交后的回调函数，
 * @ref 大发（bigfa）https://fatesinger.com/59
 * @return  void
 * @since   1.0
 * @note    9.2     初版
 * @note    9.5     2026-11-26      暂时注掉那个判断
 * @version 9.6     2026-11-26      增加邮箱是博主时是否登录的判断
 * @version 9.8     2026-12-15      改变判断条件，wp_die明确返回值。
 * @see     sketchy_newcomment()
 * @see     sketchy_additional_comment_show()
 * @date    2026-12-15
 */
function ajax_comment_callback(){
    if ( ! wp_verify_nonce($_POST['nonce'],'no-comment-is-best-comment'.$_POST['comment_post_ID']) ) {
        wp_die('内部错误。','',array('response' => 403));
    }
    if (!empty($_POST['geographic'])) {
        wp_die('位置错误。','',array('response' => 403));
    }
    if (!isset($_POST['submitting']) || !isset($_POST['click_time'])) {
        wp_die('系统忙。','',array('response' => 403));
    }
    if ((int)$_POST['submitting'] - (int)$_POST['click_time'] < 5000) {
        wp_die('系统忙。','',array('response' => 403));
    }

    /*
    $email = sanitize_email($_POST['email'] ?? '');
    $content = sanitize_text_field($_POST['comment'] ?? '');
    
    $previous = get_comments([
        'author_email' => $email,
        'count'        => true,
        'status'       => 'approve'
    ]);
    if (!$previous && !is_user_logged_in()) {
        if (wp_check_comment_disallowed_list(
            $_POST['author'] ?? '',
            $email,
            $_POST['url'] ?? '',
            $content,
            $_SERVER['REMOTE_ADDR'] ?? '',
            $_SERVER['HTTP_USER_AGENT'] ?? ''
        ) || preg_match('~https?://|www\.~i', $content)) {
            $body = sprintf('<li %s><article class="comment-body"><footer class="comment-meta"><div class="comment-author vcard">%s</div><div class="comment-metadata"><span><b class="fn author-url">%s</b></span><b class="fn">%s</b><time datetime="%s">刚刚</time></div></footer><div class="comment-content">%s%s</div></article></li>', 
                    comment_class('', null, null, false),
                    '<span class="ziface">封</span>',
                    $_POST['author'] ?? '',
                    $_POST['url'] ?? '',
                    date("Y-m-d"),
                    $content,
                    '</br><p><em><b>留言包含非法特征。</b></em></p>'
                );
            $resp['result']=10;
            $resp['body']=$body;
            wp_send_json($resp) ;
            wp_die("Invalid words found.");
        }
    }
        */
    //$has_link = preg_match('~https?://|www\.|(?:[a-z0-9-]+\.)+[a-z]{2,}(?:/|\b)~i', $content);
	$new_comment = sketchy_newcomment( );
	sketchy_additional_comment_show($new_comment);

    wp_die();
}

/**
 * @brief   ajax效果时，弹出的错误窗口
 * @param string $a
 * @return never
 */
function ajax_comment_err($a) {
    header('HTTP/1.0 500 Internal Server Error');
    header('Content-Type: text/plain;charset=UTF-8');
    echo $a;
    exit;
}
